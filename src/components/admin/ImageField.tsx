"use client";

import Image from "next/image";
import { useRef, useState, useTransition } from "react";
import type { ContentImage } from "@/content/schema";
import { prepareImage } from "@/lib/image";
import { TextField } from "./fields";

/**
 * Picks, resizes and uploads one photo, then holds its URL for the form.
 *
 * The URL travels as a hidden field, so a photo is just another part of the
 * document the surrounding editor saves — there is no separate "save image"
 * step that could succeed while the save it belongs to fails.
 *
 * With no photo chosen, nothing under this path is submitted at all, which is
 * how the optional `image` stays absent rather than becoming an empty object.
 */

const ACCEPT = "image/webp,image/jpeg,image/png,image/avif";

/** The box the photo is cropped into, matching the card it appears on. */
const PREVIEW = 64;

export function ImageField({
  name,
  value,
  canUpload,
}: {
  name: string;
  value: ContentImage | undefined;
  canUpload: boolean;
}) {
  const [image, setImage] = useState<ContentImage | undefined>(value);
  const [error, setError] = useState<string>();
  const [uploading, startUpload] = useTransition();
  const input = useRef<HTMLInputElement>(null);

  function choose(file: File | undefined) {
    if (!file) return;

    setError(undefined);

    startUpload(async () => {
      try {
        const body = new FormData();
        body.append("file", await prepareImage(file));

        const response = await fetch("/api/admin/media", {
          method: "POST",
          body,
        });

        const result: { url?: string; error?: string } = await response.json();

        if (!response.ok || !result.url) {
          setError(result.error ?? "تعذّر رفع الصورة.");
          return;
        }

        /** Keep any alt text already written; the photo changed, not its subject. */
        setImage({ url: result.url, alt: image?.alt ?? "" });
      } catch {
        setError("تعذّر تحضير الصورة في المتصفّح.");
      } finally {
        /** Cleared so choosing the same file again still fires a change. */
        if (input.current) input.current.value = "";
      }
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <div>
        <p className="text-sm font-semibold text-foreground/85">
          صورة القسم{" "}
          <span className="font-medium text-muted">(اختيارية)</span>
        </p>
        <p className="mt-1 text-xs leading-5 text-muted">
          بدون صورة يظهر القسم بالأيقونة المختارة أعلاه.
        </p>
      </div>

      <div className="flex items-start gap-4">
        {image ? (
          <Image
            src={image.url}
            alt=""
            width={PREVIEW}
            height={PREVIEW}
            className="h-16 w-16 shrink-0 rounded-2xl border border-border object-cover"
          />
        ) : (
          <div
            aria-hidden="true"
            className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl border border-dashed border-border text-xs text-muted"
          >
            —
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <input
            ref={input}
            type="file"
            accept={ACCEPT}
            disabled={!canUpload || uploading}
            onChange={(event) => choose(event.target.files?.[0])}
            className="block w-full text-sm text-muted file:me-3 file:cursor-pointer file:rounded-full file:border file:border-border file:bg-card file:px-4 file:py-2 file:text-sm file:font-semibold file:text-foreground hover:file:border-brand/45 disabled:cursor-not-allowed disabled:opacity-60"
          />

          {!canUpload && (
            <p className="text-xs leading-5 text-cta">
              لا يوجد مخزن صور مُعد. أضِف{" "}
              <code dir="ltr">BLOB_READ_WRITE_TOKEN</code> لتفعيل الرفع.
            </p>
          )}

          {uploading && (
            <p role="status" className="text-xs text-muted">
              جارٍ رفع الصورة…
            </p>
          )}

          {error && (
            <p role="status" className="text-xs leading-5 text-cta">
              {error}
            </p>
          )}

          {image && (
            <button
              type="button"
              onClick={() => {
                setImage(undefined);
                setError(undefined);
              }}
              className="self-start text-xs font-semibold text-muted underline-offset-4 transition-colors duration-200 hover:text-cta hover:underline"
            >
              إزالة الصورة
            </button>
          )}
        </div>
      </div>

      {image && (
        <>
          <input type="hidden" name={`${name}.url`} value={image.url} readOnly />

          <TextField
            name={`${name}.alt`}
            label="وصف الصورة"
            hint="يُقرأ بدل الصورة لمن لا يراها، ويظهر إن تعذّر تحميلها."
            defaultValue={image.alt}
          />
        </>
      )}
    </div>
  );
}
