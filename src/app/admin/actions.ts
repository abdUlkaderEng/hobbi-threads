"use server";

import { z } from "zod";
import {
  categoriesSchema,
  heroSchema,
  navigationSchema,
  type Content,
} from "@/content/schema";
import {
  getContentForEditing,
  restoreContent,
  saveContent,
} from "@/content/store";
import { requireAdmin } from "@/lib/dal";
import { expandFormData } from "@/lib/form-data";
import {
  MEGA_MENU_FIELD,
  RESTORE_FIELD,
  VERSION_FIELD,
  toFieldKey,
  type SaveState,
} from "@/lib/save-state";

/**
 * Saving an editor's work.
 *
 * Every editor needs the same six steps — prove the session, read the form,
 * validate it, merge it into the stored document, persist it, report back —
 * and differs only in which slice of the document it owns. So the steps live
 * once, in `saveSlice`, and each editor contributes a `Slice` describing the
 * part the pipeline cannot know.
 */

const INVALID = "تحقّق من الحقول المعلّمة بالأحمر.";
const CONFLICT =
  "تم تعديل المحتوى من مكان آخر. أعد تحميل الصفحة ثم احفظ من جديد.";
const FAILED = "تعذّر الحفظ. تأكّد من إعداد مخزن المحتوى ثم حاول مرة أخرى.";
const MISSING_VERSION = "هذا الإصدار لم يبقَ في السجل.";

type Slice<T> = {
  /** Reused from the content schema — an editor never redefines its own rules. */
  schema: z.ZodType<T>;
  /** Where the validated slice belongs in the document. */
  merge: (content: Content, value: T) => Content;
  /**
   * Only for forms whose shape differs from the stored shape, where a field
   * exists for the editor's benefit rather than the document's.
   */
  fromForm?: (raw: Record<string, unknown>) => unknown;
};

function toFieldErrors(error: z.ZodError): Record<string, string[]> {
  const fieldErrors: Record<string, string[]> = {};

  for (const issue of error.issues) {
    const key = toFieldKey(issue.path);
    (fieldErrors[key] ??= []).push(issue.message);
  }

  return fieldErrors;
}

async function saveSlice<T>(
  slice: Slice<T>,
  formData: FormData,
): Promise<SaveState> {
  /**
   * The session is proven here, not by whatever page rendered the form: an
   * action is a public POST endpoint and can be called without that page ever
   * being loaded.
   */
  await requireAdmin();

  const raw = expandFormData(formData);
  const parsed = slice.schema.safeParse(
    slice.fromForm ? slice.fromForm(raw) : raw,
  );

  if (!parsed.success) {
    return {
      status: "invalid",
      message: INVALID,
      fieldErrors: toFieldErrors(parsed.error),
    };
  }

  const expectedVersion = Number(formData.get(VERSION_FIELD));

  if (!Number.isInteger(expectedVersion)) {
    console.error("[admin] save rejected: the form carried no usable version");
    return { status: "failed", message: FAILED };
  }

  try {
    const current = await getContentForEditing();
    const outcome = await saveContent(
      slice.merge(current, parsed.data),
      expectedVersion,
    );

    return outcome.status === "conflict"
      ? { status: "conflict", message: CONFLICT }
      : { status: "saved", version: outcome.content.version };
  } catch (error) {
    console.error("[admin] save failed", error);
    return { status: "failed", message: FAILED };
  }
}

const heroSlice: Slice<Content["hero"]> = {
  schema: heroSchema,
  merge: (content, hero) => ({ ...content, hero }),
};

/**
 * The form offers the mega-menu choice once as a radio group; it is folded
 * back onto the chosen link here.
 */
const navigationSlice: Slice<Content["navigation"]> = {
  schema: navigationSchema,
  merge: (content, navigation) => ({ ...content, navigation }),
  fromForm: (raw) => {
    const links = Array.isArray(raw.links) ? raw.links : [];
    const chosen = raw[MEGA_MENU_FIELD];

    return {
      contactCta: raw.contactCta,
      links: links.map((link) => {
        const fields = (link ?? {}) as Record<string, unknown>;

        return {
          ...fields,
          ...(fields.id === chosen ? { hasMegaMenu: true } : {}),
        };
      }),
    };
  },
};

/**
 * Wrapped in an object rather than taking the array bare, so that a
 * collection-level complaint — a duplicate id, an empty catalogue — arrives on
 * the `categories` path, which is the one the editor can actually show it on.
 */
const categoriesSlice: Slice<{ categories: Content["categories"] }> = {
  schema: z.object({ categories: categoriesSchema }),
  merge: (content, { categories }) => ({ ...content, categories }),
};

export async function saveHero(
  _state: SaveState | undefined,
  formData: FormData,
): Promise<SaveState> {
  return saveSlice(heroSlice, formData);
}

export async function saveCategories(
  _state: SaveState | undefined,
  formData: FormData,
): Promise<SaveState> {
  return saveSlice(categoriesSlice, formData);
}

/**
 * Puts a superseded version back.
 *
 * Not built on `saveSlice`: there is no form to read and no slice to merge,
 * only a version to name. Forcing it through the same pipeline would mean
 * adding parameters that every real editor would then have to ignore.
 */
export async function restoreVersion(
  _state: SaveState | undefined,
  formData: FormData,
): Promise<SaveState> {
  await requireAdmin();

  const version = Number(formData.get(RESTORE_FIELD));

  if (!Number.isInteger(version)) {
    return { status: "failed", message: FAILED };
  }

  try {
    const outcome = await restoreContent(version);

    return outcome.status === "missing"
      ? { status: "failed", message: MISSING_VERSION }
      : { status: "saved", version: outcome.version };
  } catch (error) {
    console.error("[admin] restore failed", error);
    return { status: "failed", message: FAILED };
  }
}

export async function saveNavigation(
  _state: SaveState | undefined,
  formData: FormData,
): Promise<SaveState> {
  return saveSlice(navigationSlice, formData);
}
