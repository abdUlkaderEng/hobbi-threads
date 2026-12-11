/**
 * Prepares a chosen photo in the browser, before it is ever uploaded.
 *
 * Phone cameras produce several megabytes at dimensions no part of this page
 * renders, so resizing here keeps both the upload and the stored file close to
 * what is actually displayed.
 *
 * Re-encoding has a second effect worth having on purpose: EXIF is dropped, so
 * the GPS coordinates of a workshop do not ship inside a product photo.
 */

/** Generous for a card thumbnail, and leaves room for a larger layout later. */
const MAX_EDGE = 1600;

const OUTPUT_TYPE = "image/webp";
const OUTPUT_QUALITY = 0.85;

export async function prepareImage(file: File): Promise<File> {
  /** `from-image` so a portrait photo does not arrive rotated. */
  const bitmap = await createImageBitmap(file, {
    imageOrientation: "from-image",
  });

  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");

  if (!context) {
    bitmap.close();
    throw new Error("Canvas is unavailable, so the photo cannot be resized.");
  }

  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, OUTPUT_TYPE, OUTPUT_QUALITY),
  );

  if (!blob) throw new Error("The photo could not be encoded.");

  return new File([blob], "photo.webp", { type: OUTPUT_TYPE });
}
