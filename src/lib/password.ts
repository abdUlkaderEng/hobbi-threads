import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

/**
 * Password hashing for the admin account.
 *
 * `node:crypto` scrypt rather than bcrypt or argon2: no native module to
 * compile or keep in step with the host's Node version, and scrypt is
 * memory-hard, which is the property that actually matters here.
 *
 * Unlike the modules that read secrets, this one carries no `server-only`
 * guard: it is pure computation, and `npm run admin:hash` imports it from the
 * command line so the stored format is defined in exactly one place.
 */

type ScryptParameters = {
  cost: number;
  blockSize: number;
  parallelization: number;
};

/** Recorded inside every hash, so raising these later keeps old hashes valid. */
const CURRENT_PARAMETERS: ScryptParameters = {
  /** 2^15, about 32 MiB per derivation. */
  cost: 32_768,
  blockSize: 8,
  parallelization: 1,
};

const KEY_LENGTH = 64;
const SALT_LENGTH = 16;

type ParsedHash = {
  parameters: ScryptParameters;
  salt: Buffer;
  key: Buffer;
};

function derive(
  password: string,
  salt: Buffer,
  parameters: ScryptParameters,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(
      /** Arabic and other non-ASCII passwords must hash the same on every keyboard. */
      password.normalize("NFKC"),
      salt,
      KEY_LENGTH,
      {
        N: parameters.cost,
        r: parameters.blockSize,
        p: parameters.parallelization,
        /** scrypt needs ~128·N·r bytes, and Node's 32 MiB default sits exactly on it. */
        maxmem: 128 * parameters.cost * parameters.blockSize * 2,
      },
      (error, key) => (error ? reject(error) : resolve(key)),
    );
  });
}

/**
 * Not `$`, the usual delimiter for this kind of string.
 *
 * The hash's only transport is an env file, and env files expand `$NAME`, so
 * `scrypt$32768$8$1$…` arrives with every segment after a `$` silently
 * replaced by an empty string. Base64 contains no `:`, so this is just as
 * unambiguous and survives the trip.
 */
const DELIMITER = ":";

/** `scrypt:cost:blockSize:parallelization:salt:key`, the last two base64. */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(SALT_LENGTH);
  const key = await derive(password, salt, CURRENT_PARAMETERS);

  return [
    "scrypt",
    CURRENT_PARAMETERS.cost,
    CURRENT_PARAMETERS.blockSize,
    CURRENT_PARAMETERS.parallelization,
    salt.toString("base64"),
    key.toString("base64"),
  ].join(DELIMITER);
}

function parseHash(storedHash: string): ParsedHash | null {
  const [scheme, cost, blockSize, parallelization, salt, key] =
    storedHash.split(DELIMITER);

  if (scheme !== "scrypt" || !salt || !key) return null;

  const parameters: ScryptParameters = {
    cost: Number(cost),
    blockSize: Number(blockSize),
    parallelization: Number(parallelization),
  };

  const usable = Object.values(parameters).every(
    (value) => Number.isInteger(value) && value > 0,
  );

  if (!usable) return null;

  return {
    parameters,
    salt: Buffer.from(salt, "base64"),
    key: Buffer.from(key, "base64"),
  };
}

/**
 * Throws, rather than returning `false`, when the stored hash cannot be read.
 *
 * A hash the server cannot parse is a broken deployment, not a failed login
 * attempt, and reporting it as "wrong password" sends whoever is debugging it
 * after the one thing that isn't wrong.
 */
export async function verifyPassword(
  password: string,
  storedHash: string,
): Promise<boolean> {
  const parsed = parseHash(storedHash);

  if (!parsed) {
    throw new Error(
      "ADMIN_PASSWORD_HASH is not a readable scrypt hash — regenerate it with `npm run admin:hash`." +
        " If it contains `$`, it predates the `:` delimited format and an env file will have mangled it.",
    );
  }

  const key = await derive(password, parsed.salt, parsed.parameters);

  /** `timingSafeEqual` throws on a length mismatch, so check that first. */
  return key.length === parsed.key.length && timingSafeEqual(key, parsed.key);
}
