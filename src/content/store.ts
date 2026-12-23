import "server-only";

import { unstable_cache, updateTag } from "next/cache";
import { z } from "zod";

import { defaultContent } from "@/content/defaults";
import {
  isPersistenceConfigured,
  readRawDocument,
  readRawHistory,
  writeRawDocument,
} from "@/content/repository";
import { contentSchema, type Content } from "@/content/schema";

/**
 * Reading and writing the editable content document.
 *
 * Three states are normal and the page renders in all of them: a stored
 * document, no store configured, and a store with nothing in it yet. Only an
 * unreachable store is an incident — and even then the page still renders,
 * from the document bundled in `defaults.ts`.
 */

/** Invalidated on save, so an edit shows up without waiting for a timer. */
const CONTENT_TAG = "content";

/** A day. A save invalidates by tag, so this only bounds the outage case. */
const CACHE_SECONDS = 86_400;

/** One superseded document, with enough of it read to describe the entry. */
export type HistoryEntry = {
  version: number;
  updatedAt: string;
  categoryCount: number;
};

export type RestoreOutcome =
  | { status: "restored"; version: number }
  | { status: "missing" };

export type SaveOutcome =
  | { status: "saved"; content: Content }
  | { status: "conflict"; current: Content };

/** A document that parsed cleanly, kept next to the bytes it came from. */
type StoredDocument = {
  raw: string;
  content: Content;
};

/** Malformed JSON and a schema mismatch are one failure to a caller: unusable. */
function decodeDocument(raw: string): unknown {
  try {
    return upgradeLegacyImages(JSON.parse(raw));
  } catch {
    return null;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Documents saved before photos became lists spell one photo as `image`.
 *
 * Folded into `images` here, where stored bytes are decoded, so the schema
 * keeps describing only today's shape while every stored version — the live
 * document and the history behind the restore screen — still parses whole.
 * The next save then persists the new spelling, and this shim reads nothing.
 */
function upgradeLegacyImages(document: unknown): unknown {
  if (!isRecord(document) || !Array.isArray(document.categories)) {
    return document;
  }

  const upgrade = (record: unknown): unknown => {
    if (!isRecord(record)) return record;

    const { image, ...rest } = record;
    const upgraded =
      rest.images === undefined && image !== undefined
        ? { ...rest, images: [image] }
        : rest;

    return Array.isArray(upgraded.children)
      ? { ...upgraded, children: upgraded.children.map(upgrade) }
      : upgraded;
  };

  return { ...document, categories: document.categories.map(upgrade) };
}

/**
 * The stored document, or `null` when there is nothing usable to read.
 *
 * "Nothing usable" covers an unconfigured store, an empty one, and a document
 * that no longer parses — a schema change should degrade to the bundled
 * document, not take the site down. Transport failures are left to throw so
 * each caller can decide whether a degraded result is acceptable.
 *
 * Reporting lives here because this is the only place that knows *why* there
 * is nothing to return. The messages state the fact rather than what any one
 * caller does about it, so they read correctly during a save as well as a
 * render.
 */
async function readStoredDocument(): Promise<StoredDocument | null> {
  const raw = await readRawDocument();

  if (raw === null) {
    console.info(
      isPersistenceConfigured()
        ? "[content] the store holds no document yet"
        : "[content] no content store is configured",
    );
    return null;
  }

  const parsed = contentSchema.safeParse(decodeDocument(raw));

  if (!parsed.success) {
    console.error(
      `[content] the stored document does not match the schema and will be ignored:\n${z.prettifyError(parsed.error)}`,
    );
    return null;
  }

  return { raw, content: parsed.data };
}

/**
 * Cached, so the catalogue is part of the statically generated page instead of
 * a fetch on every request, and tagged so a save can invalidate it on demand.
 *
 * `unstable_cache` rather than a `use cache` scope: Cache Components turned
 * out to cost the twelve `next/font` preload hints in the document head —
 * measured, not assumed — and on a page whose hero is 8xl display type that
 * extra round trip before the real font arrives is visible. Worth revisiting
 * when Partial Prerendering stops dropping them.
 *
 * The one-day window is not about freshness, which tag invalidation handles.
 * It bounds how long a page generated while the store was unreachable can
 * keep serving the bundled fallback before it refreshes itself.
 */
const readCachedContent = unstable_cache(
  async (): Promise<Content> =>
    (await readStoredDocument())?.content ?? defaultContent,
  ["content:document"],
  { tags: [CONTENT_TAG], revalidate: CACHE_SECONDS },
);

/**
 * Content for the public page.
 *
 * The fallback sits outside the cached scope on purpose: a transient outage
 * must not be written into the cache as though it were the real document.
 */
export async function getContent(): Promise<Content> {
  try {
    return await readCachedContent();
  } catch (error) {
    console.error(
      "[content] the content store could not be reached, serving the bundled document",
      error,
    );
    return defaultContent;
  }
}

/**
 * Whether edits have somewhere to go.
 *
 * Re-exported so pages ask the store about content, and never reach past it
 * into the module that happens to know about Redis.
 */
export function isContentStoreConfigured(): boolean {
  return isPersistenceConfigured();
}

/**
 * The document as stored, read past the cache.
 *
 * An editor has to work from what is actually persisted — handing a form a
 * cached copy is how a save silently reverts a newer one. Failures are not
 * swallowed here either: an editor shown the bundled document during an
 * outage would overwrite real content the moment they hit save.
 *
 * Not for the public page; calling it there opts the page out of prerendering.
 */
export async function getContentForEditing(): Promise<Content> {
  return (await readStoredDocument())?.content ?? defaultContent;
}

/**
 * Every superseded document that still parses, newest first.
 *
 * Entries that no longer satisfy the schema are left out rather than offered:
 * a restore that would immediately fail validation is not a choice worth
 * presenting. They stay in the store, so widening the schema brings them back.
 */
export async function listHistory(): Promise<HistoryEntry[]> {
  const entries: HistoryEntry[] = [];

  for (const raw of await readRawHistory()) {
    const parsed = contentSchema.safeParse(decodeDocument(raw));

    if (parsed.success) {
      entries.push({
        version: parsed.data.version,
        updatedAt: parsed.data.updatedAt,
        categoryCount: parsed.data.categories.length,
      });
    }
  }

  return entries;
}

/**
 * Puts a superseded document back, as a new version rather than by rewinding
 * the counter — so the history stays a record of what happened rather than a
 * place that gets overwritten.
 *
 * The restore archives the document it replaces, which makes it undoable by
 * the same route that performed it.
 */
export async function restoreContent(
  version: number,
): Promise<RestoreOutcome> {
  const target = (await readRawHistory())
    .map((raw) => contentSchema.safeParse(decodeDocument(raw)))
    .find((parsed) => parsed.success && parsed.data.version === version);

  if (!target?.success) return { status: "missing" };

  const current = await readStoredDocument();
  const restored = contentSchema.parse({
    ...target.data,
    version: (current?.content.version ?? defaultContent.version) + 1,
    updatedAt: new Date().toISOString(),
  });

  await writeRawDocument(JSON.stringify(restored), current?.raw ?? null);
  updateTag(CONTENT_TAG);

  return { status: "restored", version: restored.version };
}

/**
 * Persists a draft and invalidates the public page.
 *
 * `expectedVersion` is the version the editor loaded. If the stored document
 * has moved on since, the save is refused instead of silently discarding the
 * write that landed first; reconciling is the caller's call.
 *
 * Server Actions only: `updateTag` expires the entry immediately, so the
 * public page reflects the save on the very next request rather than serving
 * one stale copy the way `revalidateTag` would.
 */
export async function saveContent(
  draft: Content,
  expectedVersion: number,
): Promise<SaveOutcome> {
  const stored = await readStoredDocument();
  const currentVersion = stored?.content.version ?? defaultContent.version;

  if (currentVersion !== expectedVersion) {
    return { status: "conflict", current: stored?.content ?? defaultContent };
  }

  /**
   * Re-validated rather than trusted: this is the last point before the
   * document is persisted, and `version` and `updatedAt` are the store's to
   * set, never the caller's.
   */
  const next = contentSchema.parse({
    ...draft,
    version: currentVersion + 1,
    updatedAt: new Date().toISOString(),
  });

  await writeRawDocument(JSON.stringify(next), stored?.raw ?? null);
  updateTag(CONTENT_TAG);

  return { status: "saved", content: next };
}
