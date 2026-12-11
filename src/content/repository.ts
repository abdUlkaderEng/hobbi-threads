import "server-only";

import { getRedis, isRedisConfigured } from "@/lib/redis";

/**
 * Raw persistence for the content document.
 *
 * This is the only file that knows *where* content lives, so moving to Vercel
 * KV, Postgres or a flat file is a change here and nowhere else. The document
 * is handled as an opaque JSON string: deciding what counts as a valid
 * document belongs to the store, so swapping the backend cannot quietly
 * change the answer.
 */

const DOCUMENT_KEY = "content:document";
const HISTORY_KEY = "content:history";

/** Superseded documents kept so a bad edit stays recoverable. */
const HISTORY_LIMIT = 20;

/** Thrown when a write is attempted with no backend configured. */
export class PersistenceUnavailableError extends Error {
  constructor() {
    super(
      "No content store is configured — set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN.",
    );
    this.name = "PersistenceUnavailableError";
  }
}

export function isPersistenceConfigured(): boolean {
  return isRedisConfigured();
}

/**
 * The stored document as raw JSON — `null` when no backend is configured or
 * nothing has been saved yet. Transport and service failures throw.
 */
export async function readRawDocument(): Promise<string | null> {
  const redis = getRedis();
  if (!redis) return null;

  return await redis.get<string>(DOCUMENT_KEY);
}

/**
 * The superseded documents, newest first, as the raw JSON they were saved as.
 *
 * Returned unparsed for the same reason the current document is: whether an
 * old document still satisfies today's schema is the store's question, and an
 * entry that no longer does should be reported rather than silently dropped
 * here.
 */
export async function readRawHistory(): Promise<string[]> {
  const redis = getRedis();
  if (!redis) return [];

  return await redis.lrange<string>(HISTORY_KEY, 0, HISTORY_LIMIT - 1);
}

/**
 * Replaces the document, pushing the one it supersedes onto a capped history.
 *
 * Atomic, so the history and the document can never disagree about what was
 * replaced. The superseded document is stored as the exact bytes that were
 * read: a restore should return what was actually saved, not a re-serialized
 * approximation of it.
 */
export async function writeRawDocument(
  document: string,
  supersededDocument: string | null,
): Promise<void> {
  const redis = getRedis();
  if (!redis) throw new PersistenceUnavailableError();

  const transaction = redis.multi();
  transaction.set(DOCUMENT_KEY, document);

  if (supersededDocument !== null) {
    transaction.lpush(HISTORY_KEY, supersededDocument);
    transaction.ltrim(HISTORY_KEY, 0, HISTORY_LIMIT - 1);
  }

  await transaction.exec();
}
