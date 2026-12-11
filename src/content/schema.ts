import { z } from "zod";

/**
 * The shape of every piece of copy the site renders.
 *
 * This is the single source of truth: the TypeScript types below are inferred
 * from these schemas, so a field added here is a field the whole app sees.
 */

/** Icon keys backed by a real glyph in `components/icons.tsx`. */
export const categoryIconKeys = [
  "carpet",
  "needle",
  "sack",
  "coil",
  "elastic",
  "shirt",
] as const;

export const categoryIconSchema = z.enum(categoryIconKeys);

/** Ids double as in-page anchor targets and DOM ids, so they stay URL-safe. */
const idSchema = z
  .string()
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "المعرّف يجب أن يكون أحرفاً لاتينية صغيرة وأرقاماً وشُرطات فقط",
  );

/**
 * Links are in-page anchors today. Paths, https, tel and mailto are allowed so
 * real pages and a WhatsApp or phone CTA need no schema change; `http:` and
 * `javascript:` are deliberately not, since content is admin-supplied.
 */
const linkSchema = z
  .string()
  .regex(
    /^(#[a-z0-9-]+|\/[^\s]*|https:\/\/[^\s]+|tel:[+\d\s-]+|mailto:[^\s@]+@[^\s@]+)$/,
    "الرابط يجب أن يكون مرساة مثل #products أو مساراً يبدأ بـ / أو رابط https أو tel أو mailto",
  );

export const ctaLinkSchema = z.object({
  label: z.string().min(1).max(40),
  href: linkSchema,
});

/**
 * No width or height.
 *
 * Photos are rendered at a size the design decides, cropped to fill a fixed
 * box, so intrinsic dimensions change nothing on the page. Storing them would
 * mean trusting numbers the browser reported about a file it had just
 * re-encoded, for no benefit.
 */
export const contentImageSchema = z.object({
  url: z.url(),
  /** Required, not optional: a decorative product photo still needs a name. */
  alt: z.string().min(1).max(120),
});

export const categoryChildSchema = z.object({
  id: idSchema,
  title: z.string().min(1).max(60),
  href: linkSchema,
  image: contentImageSchema.optional(),
});

export const categorySchema = z.object({
  id: idSchema,
  title: z.string().min(1).max(60),
  /** Short supporting line shown under the title. */
  tagline: z.string().min(1).max(160),
  href: linkSchema,
  icon: categoryIconSchema,
  image: contentImageSchema.optional(),
  /**
   * Absent, never empty. `CategoryMenu` reads the presence of children as
   * "this card expands", so `[]` would render a toggle that opens onto nothing.
   */
  children: z.array(categoryChildSchema).min(1).max(12).optional(),
});

export const heroSchema = z.object({
  badge: z.string().min(1).max(80),
  headline: z.string().min(1).max(60),
  tagline: z.string().min(1).max(80),
  paragraph: z.string().min(1).max(400),
  primaryCta: ctaLinkSchema,
  secondaryCta: ctaLinkSchema,
  /** Stat values are counted from `categories`; only the labels are copy. */
  stats: z.object({
    categoriesLabel: z.string().min(1).max(40),
    productsLabel: z.string().min(1).max(40),
  }),
  trustLine: z.string().min(1).max(80),
  scrollLabel: z.string().min(1).max(24),
});

export const navLinkSchema = z.object({
  id: idSchema,
  label: z.string().min(1).max(40),
  href: linkSchema,
  /** Renders the products mega menu instead of a plain link. */
  hasMegaMenu: z.boolean().optional(),
});

function isUnique(values: string[]): boolean {
  return new Set(values).size === values.length;
}

/**
 * Each collection carries its own invariants rather than leaving them to the
 * document that happens to contain it.
 *
 * That way an editor saving one slice is held to exactly the same rules as a
 * full document write, and a validation error arrives on the collection's own
 * path instead of at the root where no field could show it.
 */
export const navLinksSchema = z
  .array(navLinkSchema)
  .min(1)
  .max(8)
  /** `HeaderNav` drives the mega menu from one trigger ref and one open flag. */
  .refine(
    (links) => links.filter((link) => link.hasMegaMenu).length <= 1,
    "لا يمكن تعيين أكثر من رابط واحد بقائمة منسدلة",
  )
  .refine(
    (links) => isUnique(links.map((link) => link.id)),
    "معرّفات روابط القائمة مكررة",
  );

export const navigationSchema = z.object({
  links: navLinksSchema,
  contactCta: ctaLinkSchema,
});

export const categoriesSchema = z
  .array(categorySchema)
  .min(1)
  .max(24)
  /** Category and type ids share one namespace: both become anchors on the page. */
  .refine(
    (categories) =>
      isUnique(
        categories.flatMap((category) => [
          category.id,
          ...(category.children?.map((child) => child.id) ?? []),
        ]),
      ),
    "معرّفات الأقسام أو الأنواع مكررة",
  );

export const contentSchema = z.object({
  /** Bumped on every save; the admin store uses it to detect lost updates. */
  version: z.number().int().nonnegative(),
  /** ISO 8601, stamped by the store on write. */
  updatedAt: z.string(),
  hero: heroSchema,
  navigation: navigationSchema,
  categories: categoriesSchema,
});

export type CategoryIcon = z.infer<typeof categoryIconSchema>;
export type CtaLink = z.infer<typeof ctaLinkSchema>;
export type ContentImage = z.infer<typeof contentImageSchema>;
export type CategoryChild = z.infer<typeof categoryChildSchema>;
export type Category = z.infer<typeof categorySchema>;
export type HeroCopy = z.infer<typeof heroSchema>;
export type NavLink = z.infer<typeof navLinkSchema>;
export type Navigation = z.infer<typeof navigationSchema>;
export type Content = z.infer<typeof contentSchema>;
