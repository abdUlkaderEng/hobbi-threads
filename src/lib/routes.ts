/**
 * The two paths auth decisions turn on, named once.
 *
 * Shared by the proxy, the DAL and the sign-in and sign-out actions, none of
 * which should be the place a path is spelled out.
 */
export const LOGIN_PATH = "/login";
export const ADMIN_PATH = "/admin";

/**
 * The editors, in the order they appear in the admin nav.
 *
 * One list, so adding an editor cannot leave the nav behind.
 */
export const ADMIN_SECTIONS = [
  { href: ADMIN_PATH, label: "نظرة عامة" },
  { href: `${ADMIN_PATH}/categories`, label: "الأقسام" },
  { href: `${ADMIN_PATH}/hero`, label: "الواجهة" },
  { href: `${ADMIN_PATH}/navigation`, label: "القائمة" },
  { href: `${ADMIN_PATH}/history`, label: "السجل" },
] as const;
