import "server-only";

import { redirect } from "next/navigation";
import { cache } from "react";
import { LOGIN_PATH } from "@/lib/routes";
import { readSession, type Session } from "@/lib/session";

/**
 * The gate every admin page and every admin action goes through.
 *
 * Rendering a form only on a protected page is not a security boundary:
 * Server Actions are reachable as plain POST requests by anyone who knows the
 * action id, without the UI ever being loaded. So the check belongs next to
 * the work, not around it — and in a page or action, never in a layout, since
 * layouts do not re-render on navigation and cannot stop sibling segments
 * from rendering.
 */

/**
 * Memoised for the lifetime of one request, so several components and actions
 * can each assert the session without re-verifying the token every time.
 */
export const getSession = cache(readSession);

/** The current session, or a redirect to the login page. */
export async function requireAdmin(): Promise<Session> {
  const session = await getSession();

  if (!session) redirect(LOGIN_PATH);

  return session;
}
