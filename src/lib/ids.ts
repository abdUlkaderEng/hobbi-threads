/** Lowercase latin and digits only, to satisfy the schema's id rule. */
const ALPHABET = "abcdefghijklmnopqrstuvwxyz0123456789";

const SUFFIX_LENGTH = 6;

/**
 * An id for a newly added item.
 *
 * Ids become in-page anchors and DOM ids, so they have to be latin slugs — but
 * the titles they would otherwise be derived from are Arabic and do not
 * transliterate into anything readable. So a new id is synthetic, and the
 * editor never has to invent one.
 *
 * Random rather than sequential: a counter would collide the moment two items
 * are added, removed and added again.
 */
export function createId(prefix: string): string {
  const bytes = crypto.getRandomValues(new Uint8Array(SUFFIX_LENGTH));
  const suffix = Array.from(
    bytes,
    (byte) => ALPHABET[byte % ALPHABET.length],
  ).join("");

  return `${prefix}-${suffix}`;
}
