export type NavLink = {
  id: string;
  label: string;
  href: string;
  /** Renders the products mega menu instead of a plain link. */
  hasMegaMenu?: boolean;
};

export const navLinks: NavLink[] = [
  { id: "home", label: "الرئيسية", href: "#home" },
  { id: "products", label: "المنتجات", href: "#products", hasMegaMenu: true },
  { id: "about", label: "من نحن", href: "#about" },
  { id: "contact", label: "تواصل معنا", href: "#contact" },
];
