import { categories, productCount } from "./categories";

/**
 * Resolved from the environment so no placeholder domain ever ships.
 * Set NEXT_PUBLIC_SITE_URL once a real domain exists; Vercel fills in its own.
 */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/$/, "");

export const site = {
  name: "حبي للخيوط",
  tagline: "شغفٌ يُنسج خيطاً بخيط",
  title: "حبي للخيوط | خيوط الحبكة والنايلون والمطاط وخيوط الألبسة",
  description:
    "حبي للخيوط — تشكيلة متكاملة من الخيوط الصناعية: خيط حبكة موكيت، خيط نايلون للتنجيد وإبرة الموكيت، خيط شوالات، خيط جدل حراري للف المحركات، خيط مطاط للصيد والخياطة، وخيوط الألبسة درزة وحبكة. جودة ثابتة وتوريد يُعتمد عليه للمصانع والورش وتجار الجملة.",
  locale: "ar_AR",
  language: "ar",
  url: siteUrl,
} as const;

/** Search terms that mirror what the catalogue actually contains. */
export const siteKeywords = [
  site.name,
  "خيوط",
  "خيوط صناعية",
  "خيوط بالجملة",
  "توريد خيوط",
  "خيوط خياطة",
  "خيوط تنجيد",
  ...categories.flatMap((category) => [
    category.title,
    ...(category.children?.map((child) => `${category.title} ${child.title}`) ??
      []),
  ]),
];

/** Per-section copy used for headings, aria labels and structured data. */
export const sections = {
  hero: {
    id: "home",
    name: "الواجهة الرئيسية",
    description: `${site.name} — ${site.tagline}. ${categories.length} أقسام رئيسية و${productCount} نوعاً من الخيوط الصناعية.`,
  },
  products: {
    id: "products",
    name: "أقسام المنتجات",
    description:
      "تصفّح أقسام الخيوط لدى حبي للخيوط واعرض الأنواع المتوفرة تحت كل قسم.",
  },
} as const;
