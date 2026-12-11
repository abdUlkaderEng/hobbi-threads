"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { authenticateAdmin } from "@/lib/admin";
import {
  checkRateLimit,
  clearFailures,
  recordFailure,
} from "@/lib/rate-limit";
import { ADMIN_PATH, LOGIN_PATH } from "@/lib/routes";
import { createSession, deleteSession } from "@/lib/session";

/**
 * One message for every way signing in can fail.
 *
 * Telling the visitor that the address was right but the password was not
 * hands an attacker half the answer.
 */
const INVALID_CREDENTIALS = "البريد الإلكتروني أو كلمة المرور غير صحيحة.";
const UNEXPECTED_FAILURE = "تعذّر تسجيل الدخول، حاول مرة أخرى.";

const SIGN_IN_SCOPE = "sign-in";

function tooManyAttempts(retryAfterSeconds: number): string {
  const minutes = Math.max(1, Math.ceil(retryAfterSeconds / 60));

  return `محاولات كثيرة. أعد المحاولة بعد ${minutes} دقيقة.`;
}

/**
 * Who is attempting to sign in, for rate-limiting purposes.
 *
 * Behind Vercel this header is set by the platform, which overwrites anything
 * the client sent. Behind a proxy that forwards it blindly it could be spoofed
 * to evade the limit — worth knowing before putting this behind one.
 *
 * With no proxy at all, as in local development, there is no address to read
 * and every attempt shares one bucket.
 */
async function identifyCaller(): Promise<string> {
  const forwarded = (await headers()).get("x-forwarded-for");

  return forwarded?.split(",")[0]?.trim() || "unknown";
}

export type SignInState = { error: string } | undefined;

/**
 * Deliberately not `z.email()`: rejecting a malformed address before hashing
 * would answer in microseconds where a real attempt takes ~32 MiB of scrypt,
 * and that difference is itself an answer. Length caps only, so every
 * submission costs the same.
 */
const credentialsSchema = z.object({
  email: z.string().min(1).max(320),
  password: z.string().min(1).max(200),
});

export async function signIn(
  _state: SignInState,
  formData: FormData,
): Promise<SignInState> {
  const caller = await identifyCaller();

  /**
   * Checked before anything else, so a guesser cannot make the server spend
   * ~32 MiB of scrypt on each of their attempts either.
   */
  const limit = await checkRateLimit(SIGN_IN_SCOPE, caller);

  if (!limit.allowed) {
    return { error: tooManyAttempts(limit.retryAfterSeconds) };
  }

  const submitted = credentialsSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!submitted.success) {
    await recordFailure(SIGN_IN_SCOPE, caller);
    return { error: INVALID_CREDENTIALS };
  }

  const { email, password } = submitted.data;

  try {
    if (!(await authenticateAdmin(email, password))) {
      await recordFailure(SIGN_IN_SCOPE, caller);
      return { error: INVALID_CREDENTIALS };
    }

    /** A success clears the counter, so the admin cannot lock themselves out. */
    await clearFailures(SIGN_IN_SCOPE, caller);
    await createSession(email);
  } catch (error) {
    /** A misconfigured server is not the visitor's fault, and not their business either. */
    console.error("[auth] sign-in failed", error);
    return { error: UNEXPECTED_FAILURE };
  }

  /** Outside the try: `redirect` works by throwing, and must not be caught. */
  redirect(ADMIN_PATH);
}

export async function signOut(): Promise<void> {
  await deleteSession();
  redirect(LOGIN_PATH);
}
