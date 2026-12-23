"use client";

import {
  createContext,
  useActionState,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import type { FormEvent, ReactNode } from "react";
import { VERSION_FIELD, type SaveState } from "@/lib/save-state";
import { ConfirmDialog } from "./ConfirmDialog";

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
const StructureChangeContext = createContext<(description: string) => void>(
  () => {},
);

/** Lets a field find its own error without being handed the whole form state. */
export function useFieldErrors(): Record<string, string[]> {
  return useContext(FieldErrorsContext);
}

/**
 * Announces that rows were added, removed or moved — in words, because the
 * description becomes a line of the save confirmation's summary.
 *
 * The announcement also retires positional field errors: they are keyed by
 * position, so once the positions change they describe rows that have moved
 * on, and reporting them against whatever now sits at that index would be
 * worse than reporting nothing.
 */
export function useStructureChange(): (description: string) => void {
  return useContext(StructureChangeContext);
}

/** For a control that somehow carries no label; every field here has one. */
const UNLABELLED = "حقول أخرى";

type EditorFormProps = {
  action: SaveAction;
  /** The version the content was loaded at, for lost-update detection. */
  version: number;
  children: ReactNode;
};

export function EditorForm({ action, version, children }: EditorFormProps) {
  /**
   * What changed since the last successful save, in words: the labels of the
   * fields typed into, and each row or photo action as the control described
   * it. Together they are the dirty flag, the save confirmation's summary,
   * and what the discard button offers to throw away.
   */
  const [editedFields, setEditedFields] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const [actions, setActions] = useState<readonly string[]>([]);

  const [state, submit, pending] = useActionState<
    SaveState | undefined,
    FormData
  >(
    /**
     * The change log empties when a save *lands*, not when one is attempted:
     * a save refused by validation leaves the changes exactly as unsaved as
     * they were, so the discard button, the unload warning and the next
     * confirmation summary must all keep describing them.
     */
    async (previous, formData) => {
      const result = await action(previous, formData);

      if (result.status === "saved") {
        setEditedFields(new Set());
        setActions([]);
      }

      return result;
    },
    undefined,
  );

  const [restructured, setRestructured] = useState(false);

  const dirty = editedFields.size > 0 || actions.length > 0;

  /** For the unload listener, which must read dirtiness without resubscribing. */
  const dirtyRef = useRef(false);

  useEffect(() => {
    dirtyRef.current = dirty;
  }, [dirty]);

  /** A reload with unsaved edits is the one loss the browser can still stop. */
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (dirtyRef.current) event.preventDefault();
    };

    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  function recordEdit(event: FormEvent<HTMLFormElement>) {
    const control = event.target as HTMLInputElement;

    /** Photo picks are described by the photo field itself, in better words. */
    if (control.type === "file") return;

    const label =
      control.labels?.[0]?.textContent?.trim() ||
      control.getAttribute("aria-label") ||
      UNLABELLED;

    setEditedFields((current) =>
      current.has(label) ? current : new Set(current).add(label),
    );
  }

  function recordAction(description: string) {
    setRestructured(true);
    setActions((current) =>
      current.includes(description) ? current : [...current, description],
    );
  }

  /**
   * Discarding is a full reload on purpose: the server re-renders the editor
   * from the stored document, which is right even after a save earlier in the
   * session — a client-side reset could only restore what the page first
   * loaded with. The ref is lowered first so the unload warning does not
   * argue with a loss the admin just confirmed.
   */
  function discard() {
    dirtyRef.current = false;
    window.location.reload();
  }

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
      onInput={recordEdit}
      /**
       * Enter in a text field would submit straight past the confirmation, so
       * it is routed to nothing: saving is the save button's job. Textareas
       * keep Enter for new lines and buttons for activation, because neither
       * is an `<input>`.
       */
      onKeyDown={(event) => {
        if (event.key === "Enter" && event.target instanceof HTMLInputElement) {
          event.preventDefault();
        }
      }}
      className="flex flex-col gap-7"
    >
      <input type="hidden" name={VERSION_FIELD} value={currentVersion} />

      <StructureChangeContext.Provider value={recordAction}>
        <FieldErrorsContext.Provider value={fieldErrors}>
          {children}
        </FieldErrorsContext.Provider>
      </StructureChangeContext.Provider>

      <SaveBar
        state={state}
        pending={pending}
        dirty={dirty}
        editedFields={[...editedFields]}
        actions={actions}
        onDiscard={discard}
      />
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
 * What the status line says and in what colour.
 *
 * A failed save's message holds the floor until the next attempt — those
 * changes are still unsaved *because* of it. A successful save's message, by
 * contrast, is retired by the first fresh edit: it no longer holds.
 */
function banner(
  state: SaveState | undefined,
  dirty: boolean,
): { message: string; tone: string } {
  if (state !== undefined && state.status !== "saved") {
    return { message: state.message, tone: statusTone[state.status] };
  }

  if (dirty) {
    return { message: "تغييرات غير محفوظة", tone: "text-foreground/60" };
  }

  if (state !== undefined) {
    return {
      message: `تم الحفظ — الإصدار ${state.version}`,
      tone: statusTone.saved,
    };
  }

  return { message: "", tone: "" };
}

/**
 * Floats pinned to the bottom of the screen while the form scrolls, so saving
 * never means scrolling — the one control a long catalogue always needs in
 * reach, especially on a phone.
 *
 * Both of its buttons ask first. Saving shows what is about to be published;
 * discarding states what is about to be lost. Only the save confirmation is a
 * submit button, so the confirmed save goes through the form like any other.
 */
function SaveBar({
  state,
  pending,
  dirty,
  editedFields,
  actions,
  onDiscard,
}: {
  state: SaveState | undefined;
  pending: boolean;
  dirty: boolean;
  editedFields: readonly string[];
  actions: readonly string[];
  onDiscard: () => void;
}) {
  const [confirming, setConfirming] = useState<"save" | "discard" | null>(null);

  const { message, tone } = banner(state, dirty);

  return (
    <div className="sticky bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30">
      <div className="flex items-center gap-1.5 rounded-2xl border border-border/60 bg-card/90 p-2.5 shadow-[0_18px_44px_-20px] shadow-foreground/50 backdrop-blur-xl sm:gap-3 sm:p-3">
        <button
          type="button"
          onClick={() => setConfirming("save")}
          disabled={pending}
          className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl bg-brand-deep px-5 text-sm font-semibold tracking-tight text-white shadow-[0_12px_28px_-14px] shadow-brand-deep transition-[background-color,box-shadow] duration-200 hover:bg-[#93472f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60 sm:px-7"
        >
          {pending ? "جارٍ الحفظ…" : "حفظ التغييرات"}
        </button>

        <button
          type="button"
          onClick={() => setConfirming("discard")}
          disabled={pending || !dirty}
          className="inline-flex h-11 shrink-0 items-center rounded-xl px-3 text-sm font-semibold text-muted transition-colors duration-200 hover:bg-cta/10 hover:text-cta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cta/50 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-muted sm:px-4"
        >
          تجاهل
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

      <ConfirmDialog
        open={confirming === "save"}
        onClose={() => setConfirming(null)}
        title="حفظ التغييرات؟"
        confirmLabel="تأكيد الحفظ"
        cancelLabel="متابعة التحرير"
        confirmType="submit"
      >
        <ChangeSummary editedFields={editedFields} actions={actions} />
      </ConfirmDialog>

      <ConfirmDialog
        open={confirming === "discard"}
        onClose={() => setConfirming(null)}
        title="تجاهل التغييرات؟"
        confirmLabel="نعم، تجاهل"
        danger
        onConfirm={onDiscard}
      >
        <p className="text-sm leading-6 text-muted">
          تُسترجع آخر نسخة محفوظة وتُفقد كل التعديلات غير المحفوظة.
        </p>
      </ConfirmDialog>
    </div>
  );
}

/** Summary lines beyond this many collapse into a count. */
const MAX_SUMMARY_LINES = 5;

/** Edited-field labels beyond this many collapse into the first line's count. */
const MAX_LISTED_FIELDS = 4;

/** What the save is about to publish, as the admin's own actions. */
function ChangeSummary({
  editedFields,
  actions,
}: {
  editedFields: readonly string[];
  actions: readonly string[];
}) {
  if (editedFields.length === 0 && actions.length === 0) {
    return (
      <p className="text-sm leading-6 text-muted">
        لا توجد تغييرات منذ آخر حفظ — سيُحفظ المحتوى كما هو.
      </p>
    );
  }

  const lines: string[] = [];

  if (editedFields.length > 0) {
    const listed = editedFields.slice(0, MAX_LISTED_FIELDS);
    const rest = editedFields.length - listed.length;

    lines.push(
      `تعديل: ${listed.join("، ")}${rest > 0 ? ` و${rest} أخرى` : ""}`,
    );
  }

  lines.push(...actions);

  const listed = lines.slice(0, MAX_SUMMARY_LINES);
  const rest = lines.length - listed.length;

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm leading-6 text-muted">
        سيظهر على الموقع فور الحفظ:
      </p>

      <ul className="flex flex-col gap-1.5 rounded-xl bg-surface/60 p-3 text-sm leading-6 text-foreground/85">
        {listed.map((line) => (
          <li key={line} className="flex items-start gap-2">
            <span
              aria-hidden="true"
              className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-brand"
            />
            <span className="min-w-0">{line}</span>
          </li>
        ))}

        {rest > 0 && <li className="text-muted">و{rest} تغييرات أخرى…</li>}
      </ul>
    </div>
  );
}
