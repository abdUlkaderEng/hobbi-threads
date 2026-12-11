"use client";

import { useActionState, useState } from "react";
import { RESTORE_FIELD, type SaveState } from "@/lib/save-state";

/**
 * Restores one superseded version, asking twice.
 *
 * Two clicks rather than a browser `confirm()`: the dialog is untranslatable,
 * blocks the page, and reads as a system error rather than a question the page
 * is asking. Arming also cannot be missed, which is the point.
 */
export function RestoreButton({
  version,
  action,
}: {
  version: number;
  action: (
    state: SaveState | undefined,
    formData: FormData,
  ) => Promise<SaveState>;
}) {
  const [state, submit, pending] = useActionState<
    SaveState | undefined,
    FormData
  >(action, undefined);

  const [armed, setArmed] = useState(false);

  const message =
    state === undefined
      ? ""
      : state.status === "saved"
        ? `تم الاسترجاع — الإصدار ${state.version}`
        : state.status === "failed"
          ? state.message
          : "";

  return (
    <form action={submit} className="flex flex-wrap items-center gap-3">
      <input type="hidden" name={RESTORE_FIELD} value={version} readOnly />

      {armed ? (
        <>
          <button
            type="submit"
            disabled={pending}
            className="inline-flex h-10 items-center rounded-full bg-cta px-4 text-sm font-semibold text-foreground transition-colors duration-200 hover:bg-cta/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 disabled:opacity-60"
          >
            {pending ? "جارٍ الاسترجاع…" : "تأكيد الاسترجاع"}
          </button>

          <button
            type="button"
            onClick={() => setArmed(false)}
            className="text-sm font-semibold text-muted transition-colors duration-200 hover:text-foreground"
          >
            إلغاء
          </button>
        </>
      ) : (
        <button
          type="button"
          onClick={() => setArmed(true)}
          className="inline-flex h-10 items-center rounded-full border border-border bg-card px-4 text-sm font-semibold text-foreground transition-colors duration-200 hover:border-brand/45 hover:bg-brand-soft/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
        >
          استرجاع هذا الإصدار
        </button>
      )}

      {message && (
        <p role="status" aria-live="polite" className="text-sm text-secondary">
          {message}
        </p>
      )}
    </form>
  );
}
