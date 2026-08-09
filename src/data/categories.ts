export type CategoryIcon =
  | "carpet"
  | "needle"
  | "sack"
  | "coil"
  | "elastic"
  | "shirt";

export type CategoryChild = {
  id: string;
  title: string;
  href: string;
};

export type Category = {
  id: string;
  title: string;
  /** Short supporting line shown under the title. */
  tagline: string;
  href: string;
  icon: CategoryIcon;
  children?: CategoryChild[];
};

export const categories: Category[] = [
  {
    id: "carpet-overlock",
    title: "خيط حبكة موكيت",
    tagline: "لحبكة وتشطيب حواف الموكيت والسجاد بمظهر نظيف ومتين.",
    href: "#carpet-overlock",
    icon: "carpet",
  },
  {
    id: "sacks",
    title: "خيط شوالات",
    tagline: "لخياطة وإغلاق الأكياس والشوالات بثبات وسرعة.",
    href: "#sacks",
    icon: "sack",
  },
  {
    id: "motor-winding",
    title: "خيط جدل حراري لف محركات",
    tagline: "مقاوم للحرارة، لربط وتثبيت ملفات المحركات الكهربائية.",
    href: "#motor-winding",
    icon: "coil",
  },
  {
    id: "nylon",
    title: "خيط نايلون",
    tagline: "متانة عالية ومقاومة للشد، لأعمال التنجيد والخياطة الثقيلة.",
    href: "#nylon",
    icon: "needle",
    children: [
      { id: "nylon-carpet-needle", title: "إبرة موكيت", href: "#nylon-carpet-needle" },
      { id: "nylon-auto", title: "تنجيد سيارات", href: "#nylon-auto" },
      { id: "nylon-furniture", title: "تنجيد مفروشات", href: "#nylon-furniture" },
      { id: "nylon-clear", title: "شفاف", href: "#nylon-clear" },
    ],
  },
  {
    id: "elastic",
    title: "خيط مطاط",
    tagline: "مرونة عالية واسترجاع ممتاز لاستخدامات متعددة.",
    href: "#elastic",
    icon: "elastic",
    children: [
      { id: "elastic-fishing", title: "صيد", href: "#elastic-fishing" },
      { id: "elastic-sewing", title: "خياطة", href: "#elastic-sewing" },
    ],
  },
  {
    id: "apparel",
    title: "خيط ألبسة",
    tagline: "خيوط خياطة للألبسة بألوان ثابتة وتشطيب ناعم.",
    href: "#apparel",
    icon: "shirt",
    children: [
      { id: "apparel-lockstitch", title: "درزة", href: "#apparel-lockstitch" },
      { id: "apparel-overlock", title: "حبكة", href: "#apparel-overlock" },
    ],
  },
];

/** Total number of individually named products across all categories. */
export const productCount = categories.reduce(
  (total, category) => total + (category.children?.length ?? 1),
  0,
);
