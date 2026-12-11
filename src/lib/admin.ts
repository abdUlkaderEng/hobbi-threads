import "server-only";

import { verifyPassword } from "@/lib/password";

/**
 * Who the admin is, and how to prove it.
 *
 * One account, defined entirely by environment variables, because this site
 * has one owner. Growing to several editors means replacing this file with a
 * table — nothing above it needs to know which it is.
 */

function getCredentials(): { email: string; passwordHash: string } {
  const email = process.env.ADMIN_EMAIL;
  const passwordHash = process.env.ADMIN_PASSWORD_HASH;

  if (!email || !passwordHash) {
    throw new Error(
      "ADMIN_EMAIL and ADMIN_PASSWORD_HASH must both be set — run `npm run admin:hash`.",
    );
  }

  return { email, passwordHash };
}

/**
 * True only for the right email *and* the right password.
 *
 * The hash is verified even when the email is already wrong, so a wrong
 * address costs the same ~32 MiB of scrypt as a wrong password and the
 * response time cannot be used to confirm which address is the real one.
 */
export async function authenticateAdmin(
  email: string,
  password: string,
): Promise<boolean> {
  const credentials = getCredentials();

  const passwordMatches = await verifyPassword(
    password,
    credentials.passwordHash,
  );

  const emailMatches =
    email.trim().toLowerCase() === credentials.email.trim().toLowerCase();

  return emailMatches && passwordMatches;
}
