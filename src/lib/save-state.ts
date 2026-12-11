/**
 * The contract between an editor form and the action that saves it.
 *
 * Shared by both sides so neither invents its own spelling of a field key or
 * its own idea of what "saved" looks like.
 */

/**
 * Carries the version the form was loaded from, kept out of band from the
 * content fields so it can never be mistaken for one.
 */
export const VERSION_FIELD = "__version";

/**
 * Which navigation link opens the products menu.
 *
 * One choice across the whole list rather than a flag per link — the schema
 * refuses more than one — so the form asks for it once and the action folds it
 * back into the links.
 */
export const MEGA_MENU_FIELD = "megaMenuLinkId";

/** Which superseded version a restore is asking for. */
export const RESTORE_FIELD = "__restoreVersion";

export type SaveState =
  | { status: "saved"; version: number }
  | { status: "invalid"; message: string; fieldErrors: Record<string, string[]> }
  | { status: "conflict"; message: string }
  | { status: "failed"; message: string };

/**
 * The one spelling of a field key.
 *
 * An input is named for its path in the schema — `primaryCta.label`,
 * `links[1].href` — but Zod reports issue paths as segments. Both sides run
 * their value through here, so `links[1].href` and `["links", 1, "href"]`
 * agree on `links.1.href` and a field can find its own error.
 */
export function toFieldKey(path: string | readonly PropertyKey[]): string {
  /** Mapped rather than joined: `Array.join` throws on a symbol segment. */
  const joined =
    typeof path === "string"
      ? path
      : path.map((segment) => String(segment)).join(".");

  return joined.replace(/\[(\d+)\]/g, ".$1");
}
