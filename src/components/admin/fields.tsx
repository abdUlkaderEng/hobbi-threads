"use client";

import { useId } from "react";
import type { ReactNode } from "react";
import { toFieldKey } from "@/lib/save-state";
import { useFieldErrors } from "./EditorForm";

/**
 * Form fields for the editors.
 *
 * A field is given its path in the content schema as its `name`, and finds its
 * own validation error from that same path. Everything a control needs to be
 * labelled, described and announced is derived once in `useField`, so the only
 * difference between a text input and a textarea is the element itself.
 */

const controlClass =
  "w-full rounded-2xl border bg-card px-4 py-3 text-[15px] text-foreground transition-colors duration-200 placeholder:text-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60";

type FieldProps = {
  name: string;
  label: string;
  defaultValue?: string;
  hint?: string;
  /** For values that are never Arabic: anchors, URLs, phone numbers. */
  dir?: "ltr" | "rtl";
};

type Field = {
  id: string;
  errors: string[];
  errorId: string;
  hintId: string;
  borderClass: string;
  /** Points the control at whichever of hint and error actually exist. */
  describedBy: string | undefined;
};

/**
 * The validation messages for one path.
 *
 * Shared with the collection and choice editors, which need their own errors
 * without rebuilding the lookup.
 */
export function useFieldIssues(name: string): string[] {
  return useFieldErrors()[toFieldKey(name)] ?? [];
}

/** One rendering of an error message, wherever it appears. */
export function FieldError({ id, issues }: { id?: string; issues: string[] }) {
  if (issues.length === 0) return null;

  return (
    <p id={id} className="text-xs leading-5 text-cta">
      {issues.join(" · ")}
    </p>
  );
}

function useField(name: string, hint: string | undefined): Field {
  const id = useId();
  const errors = useFieldIssues(name);
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;

  return {
    id,
    errors,
    errorId,
    hintId,
    borderClass: errors.length > 0 ? "border-cta/70" : "border-border",
    describedBy:
      [hint ? hintId : null, errors.length > 0 ? errorId : null]
        .filter(Boolean)
        .join(" ") || undefined,
  };
}

function FieldShell({
  field,
  label,
  hint,
  children,
}: {
  field: Field;
  label: string;
  hint: string | undefined;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={field.id}
        className="text-sm font-semibold text-foreground/85"
      >
        {label}
      </label>

      {hint && (
        <p id={field.hintId} className="text-xs leading-5 text-muted">
          {hint}
        </p>
      )}

      {children}

      <FieldError id={field.errorId} issues={field.errors} />
    </div>
  );
}

export function TextField({ name, label, defaultValue, hint, dir }: FieldProps) {
  const field = useField(name, hint);

  return (
    <FieldShell field={field} label={label} hint={hint}>
      <input
        id={field.id}
        name={name}
        type="text"
        dir={dir}
        defaultValue={defaultValue}
        aria-invalid={field.errors.length > 0}
        aria-describedby={field.describedBy}
        className={`${controlClass} ${field.borderClass} ${dir === "ltr" ? "text-start" : ""}`}
      />
    </FieldShell>
  );
}

export function TextAreaField({
  name,
  label,
  defaultValue,
  hint,
  rows = 4,
}: FieldProps & { rows?: number }) {
  const field = useField(name, hint);

  return (
    <FieldShell field={field} label={label} hint={hint}>
      <textarea
        id={field.id}
        name={name}
        rows={rows}
        defaultValue={defaultValue}
        aria-invalid={field.errors.length > 0}
        aria-describedby={field.describedBy}
        className={`${controlClass} ${field.borderClass} resize-y leading-7`}
      />
    </FieldShell>
  );
}

/** A hidden value the document needs but nobody edits, such as a record's id. */
export function HiddenField({
  name,
  value,
}: {
  name: string;
  value: string;
}) {
  return <input type="hidden" name={name} value={value} readOnly />;
}

/**
 * Groups related fields under a heading, so a long form stays readable.
 *
 * A heading over the fields rather than a box around them: the panel already
 * draws the one frame the page needs, and every border inside it is width
 * taken from the fields on a phone.
 */
export function FieldSet({
  legend,
  description,
  children,
}: {
  legend: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="flex flex-col gap-4">
      <legend className="font-display text-base font-bold tracking-tight">
        {legend}
      </legend>

      {description && (
        <p className="-mt-1 text-xs leading-5 text-muted">{description}</p>
      )}

      {children}
    </fieldset>
  );
}
