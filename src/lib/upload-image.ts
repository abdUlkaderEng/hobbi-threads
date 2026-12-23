import { prepareImage } from "@/lib/image";

/**
 * The full client journey of one chosen photo: resized and re-encoded in the
 * browser, uploaded, and handed back as the URL it is now stored at.
 *
 * Every admin control that accepts a photo calls this, so "what happens to a
 * chosen file" is defined once — including the fact that whatever format a
 * phone produces, the server only ever receives what `prepareImage` emits.
 */

/** Thrown with a message written for the screen; callers show it as-is. */
export class ImageUploadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ImageUploadError";
  }
}

const PREPARE_FAILED = "تعذّر تحضير الصورة في المتصفّح.";
const UPLOAD_FAILED = "تعذّر رفع الصورة.";

export async function uploadImage(file: File): Promise<string> {
  let prepared: File;

  try {
    prepared = await prepareImage(file);
  } catch {
    throw new ImageUploadError(PREPARE_FAILED);
  }

  const body = new FormData();
  body.append("file", prepared);

  let result: { url?: string; error?: string };

  try {
    const response = await fetch("/api/admin/media", { method: "POST", body });
    result = await response.json();
  } catch {
    throw new ImageUploadError(UPLOAD_FAILED);
  }

  if (!result.url) {
    throw new ImageUploadError(result.error ?? UPLOAD_FAILED);
  }

  return result.url;
}
