import "server-only";

import { getRedis } from "@/lib/redis";

/**
 * A fixed-window limiter for sign-in attempts.
 *
 * Hand-rolled on the Redis client already present rather than taking a
 * dependency: one counter with an expiry is the whole algorithm, and sliding
 * windows, analytics and multi-region replication would all be answers to
 * questions a single-admin landing page does not ask.
 *
 * Only *failures* are counted, and a success clears the counter — so an admin
 * who signs in and out repeatedly is never locked out of their own site, while
 * someone guessing gets ten tries per window and no more.
 *
 * Without Redis it falls back to a per-instance counter in memory. On one
 * long-running server that is equivalent; on serverless, where instances are
 * many and short-lived, it is weak. It is there so that an unconfigured
 * deployment is merely less protected rather than unprotected.
 */

const WINDOW_SECONDS = 10 * 60;
const MAX_FAILURES = 10;

export type RateLimitVerdict = {
  allowed: boolean;
  /** How long until the window resets, for telling the visitor when to retry. */
  retryAfterSeconds: number;
};

const ALLOWED: RateLimitVerdict = { allowed: true, retryAfterSeconds: 0 };

const inMemory = new Map<string, { failures: number; expiresAt: number }>();

function keyFor(scope: string, identifier: string): string {
  return `ratelimit:${scope}:${identifier}`;
}

/** Keeps the fallback map from growing for every address that ever appears. */
function pruneInMemory(now: number): void {
  for (const [key, entry] of inMemory) {
    if (entry.expiresAt <= now) inMemory.delete(key);
  }
}

export async function checkRateLimit(
  scope: string,
  identifier: string,
): Promise<RateLimitVerdict> {
  const key = keyFor(scope, identifier);
  const redis = getRedis();

  if (!redis) {
    const now = Date.now();
    pruneInMemory(now);

    const entry = inMemory.get(key);
    if (!entry || entry.failures < MAX_FAILURES) return ALLOWED;

    return {
      allowed: false,
      retryAfterSeconds: Math.ceil((entry.expiresAt - now) / 1000),
    };
  }

  const failures = Number((await redis.get<string>(key)) ?? 0);
  if (failures < MAX_FAILURES) return ALLOWED;

  const ttl = await redis.ttl(key);

  return {
    allowed: false,
    /** A key with no expiry would lock the address out forever. */
    retryAfterSeconds: ttl > 0 ? ttl : WINDOW_SECONDS,
  };
}

export async function recordFailure(
  scope: string,
  identifier: string,
): Promise<void> {
  const key = keyFor(scope, identifier);
  const redis = getRedis();

  if (!redis) {
    const now = Date.now();
    const entry = inMemory.get(key);

    inMemory.set(
      key,
      entry && entry.expiresAt > now
        ? { failures: entry.failures + 1, expiresAt: entry.expiresAt }
        : { failures: 1, expiresAt: now + WINDOW_SECONDS * 1000 },
    );

    return;
  }

  /**
   * The expiry is set on the first failure only, so the window runs from the
   * first attempt. Refreshing it on every failure would let a steady trickle
   * hold the lock open indefinitely.
   */
  const transaction = redis.multi();
  transaction.incr(key);
  transaction.expire(key, WINDOW_SECONDS, "NX");

  await transaction.exec();
}

export async function clearFailures(
  scope: string,
  identifier: string,
): Promise<void> {
  const key = keyFor(scope, identifier);
  const redis = getRedis();

  if (!redis) {
    inMemory.delete(key);
    return;
  }

  await redis.del(key);
}
