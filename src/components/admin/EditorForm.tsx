"use client";

import { createContext, useActionState, useContext, useState } from "react";
import type { ReactNode } from "react";
import { VERSION_FIELD, type SaveState } from "@/lib/save-state";

/**
 * The frame every editor is built in: the form element, the submission state,
 * the version guard and the save bar.
 *
 * An editor supplies only its fields. Everything about *how* a save happens
 * and how its outcome is shown lives here, once.
 */

type SaveAction = (
  state: SaveState | undefined,
  formData: FormData,
) => Promise<SaveState>;

const FieldErrorsContext = createContext<Record<string, string[]>>({});
const StructureChangeContext = createContext<() => void>(() => {});

/** Lets a field find its own error without being handed the whole form state. */
export function useFieldErrors(): Record<string, string[]> {
  return useContext(FieldErrorsContext);
}

/**
 * Announces that rows were added, removed or moved.
 *
 * Errors are keyed by position, so once the positions change the previous
 * ones describe rows that have moved on. Reporting them against whatever now
 * sits at that index would be worse than reporting nothing.
 */
export function useStructureChange(): () => void {
  return useContext(StructureChangeContext);
}

type EditorFormProps = {
  action: SaveAction;
  /** The version the content was loaded at, for lost-update detection. */
  version: number;
  children: ReactNode;
};

export function EditorForm({ action, version, children }: EditorFormProps) {
  const [state, submit, pending] = useActionState<
    SaveState | undefined,
    FormData
  >(action, undefined);

  const [restructured, setRestructured] = useState(false);

  const fieldErrors =
    state?.status === "invalid" && !restructured ? state.fieldErrors : {};

  /**
   * A save bumps the version, so the form has to adopt the new one or the
   * next save would look like a lost update and be refused.
   */
  const currentVersion = state?.status === "saved" ? state.version : version;

  return (
    <form
      action={submit}
      /** The next submit re-derives errors from the shape being sent now. */
      onSubmit={() => setRestructured(false)}
      className="flex flex-col gap-7"
    >
      <input type="hidden" name={VERSION_FIELD} value={currentVersion} />

      <StructureChangeContext.Provider value={() => setRestructured(true)}>
        <FieldErrorsContext.Provider value={fieldErrors}>
          {children}
        </FieldErrorsContext.Provider>
      </StructureChangeContext.Provider>

      <SaveBar state={state} pending={pending} />
    </form>
  );
}

const statusTone: Record<SaveState["status"], string> = {
  saved: "text-secondary",
  invalid: "text-cta",
  conflict: "text-cta",
  failed: "text-cta",
};

function SaveBar({
  state,
  pending,
}: {
  state: SaveState | undefined;
  pending: boolean;
}) {
  const message =
    state === undefined
      ? ""
      : state.status === "saved"
        ? `تم الحفظ — الإصدار ${state.version}`
        : state.message;

  return (
    <div className="flex flex-wrap items-center gap-4 border-t border-border pt-6">
      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-12 shrink-0 items-center justify-center rounded-full bg-brand-deep px-7 text-sm font-semibold tracking-tight text-white shadow-[0_12px_28px_-14px] shadow-brand-deep transition-[background-color,box-shadow] duration-200 hover:bg-[#93472f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "جارٍ الحفظ…" : "حفظ التغييرات"}
      </button>

      {/* Announced, so the outcome is not something only sighted users get. */}
      <p
        role="status"
        aria-live="polite"
        className={`text-sm font-medium ${state ? statusTone[state.status] : ""}`}
      >
        {message}
      </p>
    </div>
  );
}
