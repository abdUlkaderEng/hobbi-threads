import "server-only";

import { put } from "@vercel/blob";

/**
 * Where uploaded photos live.
 *
 * The only file that knows about Vercel Blob, mirroring how `content/
 * repository.ts` is the only one that knows about Redis. Moving to S3 or a
 * local directory is a change here and nowhere else.
 *
 * Nothing is ever deleted. Superseded documents in `content:history` still
 * reference the photos they were saved with, so reclaiming a blob the moment
 * a category stops pointing at it would quietly break a restore. Orphans cost
 * storage; a broken restore costs the thing the history exists for.
 */

const FOLDER = "categories";

/** Comfortably under the 4.5 MB request ceiling, and far above a resized photo. */
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;

export const ACCEPTED_TYPES = [
  "image/webp",
  "image/jpeg",
  "image/png",
  "image/avif",
] as const;

export class MediaStorageUnavailableError extends Error {
  constructor() {
    super(
      "No media storage is configured — set BLOB_READ_WRITE_TOKEN to enable uploads.",
    );
    this.name = "MediaStorageUnavailableError";
  }
}

/**
 * Read-write tokens carry this prefix. Checking it, rather than merely that
 * the variable is non-empty, is what keeps a placeholder from presenting
 * itself as working storage and failing only once someone picks a photo —
 * a configuration mistake should be reported as one.
 */
const TOKEN_PREFIX = "vercel_blob_rw_";

/** One definition of a usable token, shared by the check and the upload. */
function getToken(): string | undefined {
  const token = process.env.BLOB_READ_WRITE_TOKEN;

  return token?.startsWith(TOKEN_PREFIX) ? token : undefined;
}

export function isMediaStorageConfigured(): boolean {
  return getToken() !== undefined;
}

/**
 * Stores a photo and returns the URL to render it from.
 *
 * A random suffix is added rather than trusting the uploaded name: two
 * categories both called `photo.webp` must not overwrite each other, and a
 * caller-chosen path is a caller-chosen place to write.
 */
export async function storeImage(file: File): Promise<{ url: string }> {
  const token = getToken();

  if (!token) throw new MediaStorageUnavailableError();

  const extension = file.type.replace("image/", "");
  const { url } = await put(`${FOLDER}/photo.${extension}`, file, {
    access: "public",
    addRandomSuffix: true,
    contentType: file.type,
    /**
     * Passed explicitly rather than left to the SDK's default. It also looks
     * for `VERCEL_OIDC_TOKEN`, which `vercel env pull` writes into every
     * local environment, and prefers it — then fails, because OIDC is not
     * enabled for development. Naming the credential keeps uploads working
     * regardless of which other Vercel variables happen to be present.
     */
    token,
  });

  return { url };
}
