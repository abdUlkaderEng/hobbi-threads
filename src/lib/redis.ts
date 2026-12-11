import "server-only";

import { Redis } from "@upstash/redis";

/**
 * The Redis connection, shared by everything that needs one.
 *
 * Infrastructure rather than a feature: the content document and the login
 * rate limiter both live here, and neither should have to own the other's
 * client or know its credentials.
 */

let cachedClient: Redis | null | undefined;

/**
 * Built on first use rather than at module load, so credentials are read when
 * a request needs them and an unconfigured environment stays a supported
 * state instead of an import-time crash.
 *
 * Automatic deserialization is off so the client never guesses: a value that
 * merely looks like JSON comes back as the string it is.
 */
export function getRedis(): Redis | null {
  if (cachedClient !== undefined) return cachedClient;

  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  cachedClient =
    url && token
      ? new Redis({ url, token, automaticDeserialization: false })
      : null;

  return cachedClient;
}

export function isRedisConfigured(): boolean {
  return getRedis() !== null;
}
