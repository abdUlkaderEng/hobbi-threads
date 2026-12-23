"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { CloseIcon } from "@/components/icons";
import { MAX_ITEM_IMAGES, type ContentImage } from "@/content/schema";
import { ImageUploadError, uploadImage } from "@/lib/upload-image";
import { useStructureChange } from "./EditorForm";
import { FieldError, TextField, useFieldIssues } from "./fields";

/**
 * Picks, uploads and holds the photos of one record — up to `max` of them.
 *
 * Each stored photo travels as a hidden URL plus an alt field, so photos are
 * just more fields of the document the surrounding editor saves — there is no
 * separate "save images" step that could succeed while the save it belongs to
 * fails. With no photos, nothing under this path is submitted at all, which is
 * how the optional `images` stays absent rather than becoming an empty array.
 *
 * A chosen file previews immediately from an object URL while it uploads, so
 * on a slow phone connection the admin sees the photo they just took instead
 * of a silent wait.
 */

/**
 * `image/*` rather than a list of formats: the photos come from phones, and
 * this is what makes the gallery (and camera) offer everything the device
 * produces, HEIC included. The server still only ever receives what
 * `prepareImage` re-encodes, so the upload contract is unchanged.
 */
const ACCEPT = "image/*";

/** The box a photo is cropped into, matching the card it appears on. */
const PREVIEW = 64;

const removeButtonClass =
  "grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-border bg-card text-muted transition-colors duration-200 hover:border-cta/50 hover:text-cta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60";

export function ImagesField({
  name,
  label,
  hint,
  value,
  canUpload,
  max = MAX_ITEM_IMAGES,
}: {
  /** Path of the `images` array in the document, e.g. `categories[0].images`. */
  name: string;
  label: string;
  hint?: string;
  value: readonly ContentImage[] | undefined;
  canUpload: boolean;
  max?: number;
}) {
  const [images, setImages] = useState<ContentImage[]>(() => [
    ...(value ?? []),
  ]);
  /** Object URLs of files still uploading — each one is a preview tile. */
  const [pending, setPending] = useState<string[]>([]);
  const [error, setError] = useState<string>();
  const input = useRef<HTMLInputElement>(null);
  const issues = useFieldIssues(name);
  const onStructureChange = useStructureChange();

  const uploading = pending.length > 0;
  const slotsLeft = max - images.length - pending.length;
  const full = slotsLeft <= 0;

  /** Object URLs are manual memory: whatever is still live is freed on unmount. */
  const liveUrls = useRef(new Set<string>());

  useEffect(() => {
    const urls = liveUrls.current;
    return () => {
      for (const url of urls) URL.revokeObjectURL(url);
    };
  }, []);

  function choose(files: FileList | null) {
    const chosen = Array.from(files ?? []);
    if (chosen.length === 0) return;

    setError(
      chosen.length > slotsLeft
        ? `يمكن إضافة ${max} صور كحدٍ أقصى، فلم يُرفع ما زاد على ذلك.`
        : undefined,
    );

    for (const file of chosen.slice(0, slotsLeft)) void upload(file);

    /** Cleared so choosing the same file again still fires a change. */
    if (input.current) input.current.value = "";
  }

  async function upload(file: File) {
    const previewUrl = URL.createObjectURL(file);
    liveUrls.current.add(previewUrl);
    setPending((current) => [...current, previewUrl]);

    try {
      const url = await uploadImage(file);

      /** Alt starts empty: it names the subject, which only the editor knows. */
      setImages((current) => [...current, { url, alt: "" }]);
      onStructureChange();
    } catch (cause) {
      setError(
        cause instanceof ImageUploadError ? cause.message : "تعذّر رفع الصورة.",
      );
    } finally {
      setPending((current) => current.filter((url) => url !== previewUrl));
      liveUrls.current.delete(previewUrl);
      URL.revokeObjectURL(previewUrl);
    }
  }

  function remove(url: string) {
    setImages((current) => current.filter((image) => image.url !== url));
    setError(undefined);
    onStructureChange();
  }

  return (
    <div className="flex flex-col gap-3">
      <div>
        <p className="text-sm font-semibold text-foreground/85">
          {label}{" "}
          <span className="font-medium text-muted" dir="ltr">
            ({images.length}/{max})
          </span>
        </p>
        {hint && <p className="mt-1 text-xs leading-5 text-muted">{hint}</p>}
      </div>

      <FieldError issues={issues} />

      {(images.length > 0 || uploading) && (
        <ul className="flex flex-col gap-3">
          {/* Upload URLs carry a random suffix, so a photo's URL is its identity:
              keying on it keeps typed alt text with its photo when another is
              removed above it. */}
          {images.map((image, index) => (
            <StoredImageRow
              key={image.url}
              name={`${name}[${index}]`}
              image={image}
              onRemove={() => remove(image.url)}
            />
          ))}

          {pending.map((previewUrl) => (
            <PendingImageRow key={previewUrl} previewUrl={previewUrl} />
          ))}
        </ul>
      )}

      <input
        ref={input}
        type="file"
        accept={ACCEPT}
        multiple
        aria-label={`إضافة ${label}`}
        disabled={!canUpload || uploading || full}
        onChange={(event) => choose(event.target.files)}
        className="block w-full text-sm text-muted file:me-3 file:cursor-pointer file:rounded-full file:border file:border-border file:bg-card file:px-4 file:py-2 file:text-sm file:font-semibold file:text-foreground hover:file:border-brand/45 disabled:cursor-not-allowed disabled:opacity-60"
      />

      {!canUpload && (
        <p className="text-xs leading-5 text-cta">
          لا يوجد مخزن صور مُعد. أضِف <code dir="ltr">BLOB_READ_WRITE_TOKEN</code>{" "}
          لتفعيل الرفع.
        </p>
      )}

      {full && canUpload && (
        <p className="text-xs leading-5 text-muted">اكتمل عدد الصور.</p>
      )}

      {error && (
        <p role="status" className="text-xs leading-5 text-cta">
          {error}
        </p>
      )}
    </div>
  );
}

/** One uploaded photo: its preview, the fields that persist it, and its remove. */
function StoredImageRow({
  name,
  image,
  onRemove,
}: {
  name: string;
  image: ContentImage;
  onRemove: () => void;
}) {
  return (
    <li className="flex items-start gap-3 rounded-2xl border border-border/70 bg-card/50 p-3">
      <Image
        src={image.url}
        alt=""
        width={PREVIEW}
        height={PREVIEW}
        className="h-16 w-16 shrink-0 rounded-xl border border-border object-cover"
      />

      <input type="hidden" name={`${name}.url`} value={image.url} readOnly />

      <div className="min-w-0 flex-1">
        <TextField
          name={`${name}.alt`}
          label="وصف الصورة"
          hint="اختياري — يُقرأ بدل الصورة لمن لا يراها، ويظهر إن تعذّر تحميلها."
          defaultValue={image.alt}
        />
      </div>

      <button
        type="button"
        onClick={onRemove}
        aria-label="إزالة الصورة"
        className={removeButtonClass}
      >
        <CloseIcon className="h-4 w-4" />
      </button>
    </li>
  );
}

/** A photo on its way up: the local file as preview, until the URL replaces it. */
function PendingImageRow({ previewUrl }: { previewUrl: string }) {
  return (
    <li className="flex items-center gap-3 rounded-2xl border border-dashed border-border/70 bg-card/30 p-3">
      {/* An object URL is already the local bytes — next/image could only
          stand in the way, so it is told not to. */}
      <Image
        src={previewUrl}
        alt=""
        width={PREVIEW}
        height={PREVIEW}
        unoptimized
        className="h-16 w-16 shrink-0 animate-pulse rounded-xl border border-border object-cover opacity-70"
      />

      <p role="status" className="text-xs text-muted">
        جارٍ رفع الصورة…
      </p>
    </li>
  );
}
