"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import {
  ChevronForwardIcon,
  CloseIcon,
  ImageIcon,
} from "@/components/icons";
import type { ContentImage } from "@/content/schema";
import { useBodyScrollLock } from "@/lib/useBodyScrollLock";

/**
 * A link that opens a record's photos over the page, and the overlay it opens.
 *
 * Built on the native `<dialog>` rather than a hand-rolled overlay, which is
 * what makes it behave: focus is trapped inside, Escape closes it, the rest of
 * the page becomes inert, and it renders in the browser's top layer so no
 * z-index on the card can get in front of it. All that is left to add is the
 * scroll lock, which `dialog` does not cover.
 *
 * One photo renders exactly as before; more than one adds paging arrows and a
 * counter, nothing else — the overlay is the same either way.
 */

/** Nominal, for aspect reservation only — CSS decides the rendered size. */
const NOMINAL_WIDTH = 1600;
const NOMINAL_HEIGHT = 1200;

const navButtonClass =
  "absolute top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-white/40 bg-foreground/55 text-white backdrop-blur-sm transition-colors duration-200 hover:bg-foreground/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80";

export function PhotoLightbox({
  images,
  label,
  compact = false,
  className = "",
}: {
  /** In display order; the schema guarantees at least one. */
  images: readonly ContentImage[];
  /** What the photos are of, so the link and dialog say which one. */
  label: string;
  /** Icon-only trigger, for tight spots like the type chips. */
  compact?: boolean;
  className?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);

  useBodyScrollLock(open);

  const count = images.length;
  const image = images[Math.min(index, count - 1)];

  function show() {
    setIndex(0);
    dialog.current?.showModal();
    setOpen(true);
  }

  /** Wraps at both ends, so "next" is never a dead button. */
  function step(delta: number) {
    setIndex((current) => (current + delta + count) % count);
  }

  const triggerLabel = count > 1 ? `عرض صور ${label}` : `عرض صورة ${label}`;

  return (
    <>
      {compact ? (
        <button
          type="button"
          onClick={show}
          aria-label={triggerLabel}
          className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-border bg-card/70 text-muted transition-colors duration-200 hover:border-brand/45 hover:bg-brand-soft/80 hover:text-brand-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 ${className}`}
        >
          <ImageIcon className="h-4 w-4" />
        </button>
      ) : (
        <button
          type="button"
          onClick={show}
          aria-label={triggerLabel}
          className={`inline-flex items-center gap-1.5 rounded-full text-[11px] font-semibold text-muted transition-colors duration-200 hover:text-brand-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 ${className}`}
        >
          <ImageIcon className="h-3.5 w-3.5" />
          {count > 1 ? `عرض الصور (${count})` : "عرض الصورة"}
        </button>
      )}

      <dialog
        ref={dialog}
        onClose={() => setOpen(false)}
        /** The backdrop is part of the dialog, so a click on it targets this element. */
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current?.close();
        }}
        aria-label={`صور ${label}`}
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
            aria-label="إغلاق الصور"
            className="absolute top-3 grid h-10 w-10 place-items-center rounded-full border border-white/40 bg-foreground/55 text-white backdrop-blur-sm transition-colors duration-200 inset-e-3 hover:bg-foreground/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
          >
            <CloseIcon className="h-5 w-5" />
          </button>

          {count > 1 && (
            <>
              {/* "Next" sits where reading continues — the inline end — and
                  the forward chevron already points that way on an RTL page. */}
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="الصورة التالية"
                className={`${navButtonClass} inset-e-3`}
              >
                <ChevronForwardIcon className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="الصورة السابقة"
                className={`${navButtonClass} inset-s-3`}
              >
                <ChevronForwardIcon className="h-5 w-5 rotate-180" />
              </button>

              <p
                aria-live="polite"
                dir="ltr"
                className="absolute top-3 rounded-full border border-white/40 bg-foreground/55 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm inset-s-3"
              >
                {index + 1} / {count}
              </p>
            </>
          )}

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
