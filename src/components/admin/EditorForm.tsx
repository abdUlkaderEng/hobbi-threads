"use client";

import {
  createContext,
  useActionState,
  useContext,
  useEffect,
  useState,
} from "react";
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

  /**
   * Whether anything changed since the last submit. Typing is caught by the
   * form's own `onInput`; row surgery and photo uploads arrive through the
   * structure-change callback. Cleared on submit rather than on success, so
   * the bar reports the *outcome* of a save instead of still saying
   * "unsaved" over it; editing again re-raises the flag.
   */
  const [dirty, setDirty] = useState(false);

  /** A reload with unsaved edits is the one loss the browser can still stop. */
  useEffect(() => {
    if (!dirty) return;

    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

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
      onSubmit={() => {
        setRestructured(false);
        setDirty(false);
      }}
      onInput={() => setDirty(true)}
      className="flex flex-col gap-7"
    >
      <input type="hidden" name={VERSION_FIELD} value={currentVersion} />

      <StructureChangeContext.Provider
        value={() => {
          setRestructured(true);
          setDirty(true);
        }}
      >
        <FieldErrorsContext.Provider value={fieldErrors}>
          {children}
        </FieldErrorsContext.Provider>
      </StructureChangeContext.Provider>

      <SaveBar state={state} pending={pending} dirty={dirty} />
    </form>
  );
}

const statusTone: Record<SaveState["status"], string> = {
  saved: "text-secondary",
  invalid: "text-cta",
  conflict: "text-cta",
  failed: "text-cta",
};

/**
 * Floats pinned to the bottom of the screen while the form scrolls, so saving
 * never means scrolling — the one control a long catalogue always needs in
 * reach, especially on a phone.
 */
function SaveBar({
  state,
  pending,
  dirty,
}: {
  state: SaveState | undefined;
  pending: boolean;
  dirty: boolean;
}) {
  /** Fresh edits outrank the previous save's verdict: it no longer holds. */
  const message = dirty
    ? "تغييرات غير محفوظة"
    : state === undefined
      ? ""
      : state.status === "saved"
        ? `تم الحفظ — الإصدار ${state.version}`
        : state.message;

  const tone = dirty
    ? "text-foreground/60"
    : state
      ? statusTone[state.status]
      : "";

  return (
    <div className="sticky bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30">
      <div className="flex items-center gap-3 rounded-2xl border border-border/60 bg-card/90 p-2.5 shadow-[0_18px_44px_-20px] shadow-foreground/50 backdrop-blur-xl sm:gap-4 sm:p-3">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl bg-brand-deep px-6 text-sm font-semibold tracking-tight text-white shadow-[0_12px_28px_-14px] shadow-brand-deep transition-[background-color,box-shadow] duration-200 hover:bg-[#93472f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60 sm:px-7"
        >
          {pending ? "جارٍ الحفظ…" : "حفظ التغييرات"}
        </button>

        {/* Announced, so the outcome is not something only sighted users get. */}
        <p
          role="status"
          aria-live="polite"
          className={`min-w-0 flex-1 truncate text-sm font-medium ${tone}`}
        >
          {message}
        </p>
      </div>
    </div>
  );
}
