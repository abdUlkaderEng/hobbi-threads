"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { CloseIcon, ImageIcon } from "@/components/icons";
import type { ContentImage } from "@/content/schema";
import { useBodyScrollLock } from "@/lib/useBodyScrollLock";

/**
 * A link that opens one photo over the page, and the overlay it opens.
 *
 * Built on the native `<dialog>` rather than a hand-rolled overlay, which is
 * what makes it behave: focus is trapped inside, Escape closes it, the rest of
 * the page becomes inert, and it renders in the browser's top layer so no
 * z-index on the card can get in front of it. All that is left to add is the
 * scroll lock, which `dialog` does not cover.
 */

/** Nominal, for aspect reservation only — CSS decides the rendered size. */
const NOMINAL_WIDTH = 1600;
const NOMINAL_HEIGHT = 1200;

export function PhotoLightbox({
  image,
  label,
  className = "",
}: {
  image: ContentImage;
  /** What the photo is of, so the link and dialog say which one. */
  label: string;
  className?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useBodyScrollLock(open);

  function show() {
    dialog.current?.showModal();
    setOpen(true);
  }

  return (
    <>
      <button
        type="button"
        onClick={show}
        aria-label={`عرض صورة ${label}`}
        className={`inline-flex items-center gap-1.5 rounded-full text-[11px] font-semibold text-muted transition-colors duration-200 hover:text-brand-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 ${className}`}
      >
        <ImageIcon className="h-3.5 w-3.5" />
        عرض الصورة
      </button>

      <dialog
        ref={dialog}
        onClose={() => setOpen(false)}
        /** The backdrop is part of the dialog, so a click on it targets this element. */
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current?.close();
        }}
        aria-label={`صورة ${label}`}
        /**
         * `inset-0 m-auto` centres it, and is not redundant: a modal dialog is
         * centred by the browser's own `dialog { margin: auto }`, which
         * Tailwind's preflight resets to `0` along with every other margin.
         * Without this the overlay sits against the top corner.
         */
        className="fixed inset-0 m-auto h-fit w-fit max-h-[92dvh] max-w-[min(92vw,48rem)] rounded-3xl bg-transparent p-0 backdrop:bg-foreground/70 backdrop:backdrop-blur-sm"
      >
        <div className="relative">
          <Image
            src={image.url}
            alt={image.alt}
            width={NOMINAL_WIDTH}
            height={NOMINAL_HEIGHT}
            sizes="(max-width: 48rem) 92vw, 48rem"
            className="h-auto max-h-[80dvh] w-auto rounded-3xl object-contain"
          />

          <button
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label="إغلاق الصورة"
            className="absolute top-3 grid h-10 w-10 place-items-center rounded-full border border-white/40 bg-foreground/55 text-white backdrop-blur-sm transition-colors duration-200 inset-e-3 hover:bg-foreground/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
          >
            <CloseIcon className="h-5 w-5" />
          </button>

          {image.alt && (
            <p className="mt-3 rounded-2xl bg-foreground/55 px-4 py-2 text-center text-sm text-white backdrop-blur-sm">
              {image.alt}
            </p>
          )}
        </div>
      </dialog>
    </>
  );
}
