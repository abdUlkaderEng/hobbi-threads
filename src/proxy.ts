import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_PATH, LOGIN_PATH } from "@/lib/routes";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session";

/**
 * Front door for the admin area: turns signed-out visitors around before a
 * page renders, and keeps signed-in ones off the login form.
 *
 * This is convenience, not protection. It reads the cookie and nothing else —
 * no store, no database — and the real check runs in the DAL next to the work.
 * See `lib/dal.ts`.
 */
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? await verifySessionToken(token) : null;

  if (!session && pathname.startsWith(ADMIN_PATH)) {
    return NextResponse.redirect(new URL(LOGIN_PATH, request.url));
  }

  if (session && pathname === LOGIN_PATH) {
    return NextResponse.redirect(new URL(ADMIN_PATH, request.url));
  }

  return NextResponse.next();
}

/**
 * Only the routes whose outcome depends on a session. The public page is left
 * alone, so no proxy hop sits in front of the content people actually came for.
 */
export const config = {
  matcher: ["/admin", "/admin/:path*", "/login"],
};
