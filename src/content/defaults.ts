import type { Content } from "@/content/schema";

/**
 * The document the site ships with, and the fallback whenever the store is
 * unreachable or holds something that no longer parses — the page degrades to
 * this instead of failing to render.
 */
export const defaultContent = {
  /** Version counts saves, so 0 means "never persisted". */
  version: 0,
  /** Authored, not saved — the store stamps this on every write. */
  updatedAt: "2026-12-10T00:00:00.000Z",

  hero: {
    badge: "تشكيلة متكاملة من الخيوط الصناعية",
    headline: "حبي للخيوط",
    tagline: "شغفٌ يُنسج خيطاً بخيط",
    paragraph:
      "من خيوط الحبكة والنايلون إلى المطاط وخيوط الألبسة والصناعات — نوفّر لك الخيط المناسب لكل عمل، بجودة ثابتة وتوريد يُعتمد عليه للمصانع والورش وتجار الجملة.",
    primaryCta: { label: "تصفّح الأقسام", href: "#products" },
    secondaryCta: { label: "اطلب عرض سعر", href: "#contact" },
    stats: {
      categoriesLabel: "أقسام رئيسية",
      productsLabel: "نوعاً من الخيوط",
    },
    trustLine: "جودة ثابتة وتوريد منتظم",
    scrollLabel: "الأقسام",
  },

  navigation: {
    links: [
      { id: "home", label: "الرئيسية", href: "#home" },
      { id: "products", label: "المنتجات", href: "#products", hasMegaMenu: true },
      { id: "about", label: "من نحن", href: "#about" },
      { id: "contact", label: "تواصل معنا", href: "#contact" },
    ],
    contactCta: { label: "تواصل معنا", href: "#contact" },
  },

  categories: [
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
  ],
} satisfies Content;
