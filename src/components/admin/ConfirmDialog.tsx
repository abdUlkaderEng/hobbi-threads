"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { useBodyScrollLock } from "@/lib/useBodyScrollLock";

/**
 * A small decision overlay: a question, what it entails, and two buttons.
 *
 * The same native `<dialog>` foundation as the photo lightbox: focus is
 * trapped, Escape cancels, the page behind becomes inert. The confirm button
 * can be a real submit button (`confirmType="submit"`), so confirming a save
 * *is* the form submission rather than a second code path imitating one.
 */
export function ConfirmDialog({
  open,
  title,
  confirmLabel,
  cancelLabel = "رجوع",
  confirmType = "button",
  danger = false,
  onConfirm,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  confirmLabel: string;
  cancelLabel?: string;
  /** `submit` makes confirming submit the surrounding form. */
  confirmType?: "button" | "submit";
  /** Paints the confirm button as destructive. */
  danger?: boolean;
  onConfirm?: () => void;
  /** Fired however the dialog closes: cancel, Escape, backdrop or confirm. */
  onClose: () => void;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  useBodyScrollLock(open);

  /** The element's open state follows the prop, whichever way it moved. */
  useEffect(() => {
    const element = dialog.current;
    if (!element) return;

    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
  }, [open]);

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      /** The backdrop is part of the dialog, so a click on it targets this element. */
      onClick={(event) => {
        if (event.target === dialog.current) dialog.current?.close();
      }}
      className="fixed inset-0 m-auto h-fit w-[min(92vw,26rem)] rounded-3xl border border-border bg-card p-0 shadow-[0_30px_70px_-30px] shadow-foreground/60 backdrop:bg-foreground/55 backdrop:backdrop-blur-sm"
    >
      <div className="flex flex-col gap-4 p-5 sm:p-6">
        <h2 className="font-display text-lg font-bold tracking-tight">
          {title}
        </h2>

        {children}

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            className="inline-flex h-10 items-center rounded-xl px-4 text-sm font-semibold text-muted transition-colors duration-200 hover:bg-surface/80 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
          >
            {cancelLabel}
          </button>

          <button
            type={confirmType}
            onClick={() => {
              onConfirm?.();
              dialog.current?.close();
            }}
            className={`inline-flex h-10 items-center rounded-xl px-5 text-sm font-semibold text-white transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-card ${
              danger
                ? "bg-cta hover:bg-cta/85 focus-visible:ring-cta/60"
                : "bg-brand-deep hover:bg-[#93472f] focus-visible:ring-brand/60"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>
  );
}
