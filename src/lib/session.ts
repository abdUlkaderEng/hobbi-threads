import "server-only";

import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";

/**
 * The admin session: a signed, httpOnly cookie holding nothing but who the
 * editor is. There is no server-side session table to keep in step, and
 * nothing in the token is secret — only its signature matters.
 */

export const SESSION_COOKIE = "session";

const SESSION_DURATION_SECONDS = 7 * 24 * 60 * 60;
const ALGORITHM = "HS256";

export type Session = {
  email: string;
};

/**
 * Read on use rather than at module load, so a missing secret surfaces as a
 * clear error on the request that needed it instead of breaking the bundle.
 */
function getSigningKey(): Uint8Array {
  const secret = process.env.SESSION_SECRET;

  if (!secret) {
    throw new Error(
      "SESSION_SECRET is not set — the admin session cannot be signed.",
    );
  }

  return new TextEncoder().encode(secret);
}

export async function createSession(email: string): Promise<void> {
  const expiresAt = new Date(Date.now() + SESSION_DURATION_SECONDS * 1000);

  const token = await new SignJWT({ sub: email })
    .setProtectedHeader({ alg: ALGORITHM })
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .sign(getSigningKey());

  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    /**
     * Tied to the build, not the request host, so nothing about the cookie's
     * security depends on a header a caller controls.
     *
     * The trade-off: `next start` runs in production mode, so a local
     * production preview over plain HTTP issues a `Secure` cookie the browser
     * will refuse to store, and sign-in appears to do nothing. Use `next dev`
     * locally, or serve the preview over HTTPS.
     */
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    expires: expiresAt,
    path: "/",
  });
}

/**
 * Verifies a token in isolation, for callers that hold the cookie themselves —
 * the proxy, which runs before any request context exists.
 *
 * The algorithm is pinned: accepting whatever the token's own header asks for
 * is how signature verification gets talked out of happening.
 */
export async function verifySessionToken(
  token: string,
): Promise<Session | null> {
  try {
    const { payload } = await jwtVerify(token, getSigningKey(), {
      algorithms: [ALGORITHM],
    });

    return typeof payload.sub === "string" ? { email: payload.sub } : null;
  } catch {
    /** Expired, tampered with, or signed by a rotated secret — all the same answer. */
    return null;
  }
}

export async function readSession(): Promise<Session | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;

  return token ? await verifySessionToken(token) : null;
}

export async function deleteSession(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}
