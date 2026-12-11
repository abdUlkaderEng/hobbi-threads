import type { Category } from "@/content/schema";

/**
 * Values the page shows but nobody edits — they are counted from the catalogue,
 * so adding a category or a type updates the headline stats and the structured
 * data without anyone touching a second field.
 */

/** Total number of individually named products across all categories. */
export function countProducts(categories: Category[]): number {
  return categories.reduce(
    (total, category) => total + (category.children?.length ?? 1),
    0,
  );
}
