"use client";

import { useId, useState } from "react";
import type { ReactNode } from "react";
import { ChevronDownIcon, CloseIcon } from "@/components/icons";
import { toFieldKey } from "@/lib/save-state";
import { useFieldErrors, useStructureChange } from "./EditorForm";
import { FieldError, useFieldIssues } from "./fields";
import { dangerIconButtonClass, iconButtonClass } from "./styles";

/**
 * Editing a list of records inside a form: add, remove, reorder — as an
 * accordion, so a long catalogue reads as a list of headings and only the
 * record being worked on takes up the screen.
 *
 * Field names are built from the row's *current* position, so the indices the
 * form submits are always contiguous and `expandFormData` reads them back as a
 * proper array. Rows are keyed by id rather than index, which is what lets an
 * uncontrolled input keep the text someone typed when its row moves.
 *
 * A collapsed row hides its fields with `hidden`, never by unmounting them:
 * they still belong to the form and still submit. Removing every row, by
 * contrast, really does submit nothing for this path, which is how an optional
 * collection becomes absent rather than empty — the distinction the category
 * schema depends on.
 */

type ArrayEditorProps<T extends { id: string }> = {
  /** Field-name prefix, and the key this collection's own errors arrive under. */
  name: string;
  initialItems: readonly T[];
  createItem: () => T;
  /** Row heading, and the subject of its control labels. */
  describeItem: (item: T, index: number) => string;
  /**
   * Which of the row's own fields names it, e.g. `title`. While someone types
   * in that field the row's heading follows along, so a collapsed list always
   * shows current names, not the ones the page loaded with.
   */
  labelField?: string;
  renderItem: (item: T, path: string, index: number) => ReactNode;
  addLabel: string;
  emptyLabel: string;
  /** Below this, removing is refused; at `max`, adding is. */
  min?: number;
  max?: number;
  /** `card` rows sit raised on the page; `nested` rows sit flat inside one. */
  tone?: "card" | "nested";
};

export function ArrayEditor<T extends { id: string }>({
  name,
  initialItems,
  createItem,
  describeItem,
  labelField,
  renderItem,
  addLabel,
  emptyLabel,
  min = 0,
  max,
  tone = "card",
}: ArrayEditorProps<T>) {
  const [items, setItems] = useState<T[]>(() => [...initialItems]);
  /**
   * Rows opened by hand or by being newly created. Everything else stays
   * collapsed, so the list is an overview first and an editor second.
   */
  const [openIds, setOpenIds] = useState<ReadonlySet<string>>(new Set());
  const issues = useFieldIssues(name);
  const onStructureChange = useStructureChange();

  const canAdd = max === undefined || items.length < max;
  const canRemove = items.length > min;

  function toggle(id: string) {
    setOpenIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function move(from: number, to: number) {
    if (to < 0 || to >= items.length) return;

    setItems((current) => {
      const next = [...current];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);

      return next;
    });

    onStructureChange("تغيير ترتيب العناصر");
  }

  function remove(id: string) {
    const index = items.findIndex((item) => item.id === id);
    if (index === -1) return;

    setItems((current) => current.filter((item) => item.id !== id));
    onStructureChange(`حذف «${clip(describeItem(items[index], index))}»`);
  }

  /** A new row opens at once: it was added in order to be filled in. */
  function add() {
    const item = createItem();
    setItems((current) => [...current, item]);
    setOpenIds((current) => new Set(current).add(item.id));
    /** The add button's label is already the action, worded: "إضافة قسم". */
    onStructureChange(addLabel);
  }

  return (
    <div className="flex flex-col gap-3">
      <FieldError issues={issues} />

      {items.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border/60 px-4 py-6 text-center text-sm text-muted">
          {emptyLabel}
        </p>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {items.map((item, index) => (
            <Row
              key={item.id}
              path={`${name}[${index}]`}
              heading={describeItem(item, index)}
              labelField={labelField}
              open={openIds.has(item.id)}
              onToggle={() => toggle(item.id)}
              onMoveUp={index > 0 ? () => move(index, index - 1) : undefined}
              onMoveDown={
                index < items.length - 1
                  ? () => move(index, index + 1)
                  : undefined
              }
              onRemove={canRemove ? () => remove(item.id) : undefined}
              tone={tone}
            >
              {renderItem(item, `${name}[${index}]`, index)}
            </Row>
          ))}
        </ul>
      )}

      <button
        type="button"
        onClick={add}
        disabled={!canAdd}
        className="inline-flex h-11 w-full items-center justify-center rounded-2xl border border-dashed border-border bg-card/40 text-sm font-semibold text-muted transition-colors duration-200 hover:border-brand/45 hover:bg-brand-soft/30 hover:text-brand-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {addLabel}
      </button>
    </div>
  );
}

/** Keeps a row's name short enough for a one-line summary entry. */
function clip(text: string): string {
  return text.length > 24 ? `${text.slice(0, 24)}…` : text;
}

const rowTone = {
  card: "border border-border/50 bg-card/80 shadow-[0_10px_30px_-24px] shadow-foreground/50",
  nested: "bg-surface/60",
} as const;

/**
 * One record: a heading that is always visible, and a body that opens under it.
 *
 * The row knows whether its own fields failed validation — it holds itself
 * open and marks the heading, so an error inside a collapsed row can never be
 * saved against silently.
 */
function Row({
  path,
  heading,
  labelField,
  open,
  onToggle,
  onMoveUp,
  onMoveDown,
  onRemove,
  tone,
  children,
}: {
  path: string;
  heading: string;
  labelField: string | undefined;
  open: boolean;
  onToggle: () => void;
  /** Absent when the move or removal is not allowed from here. */
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  onRemove?: () => void;
  tone: keyof typeof rowTone;
  children: ReactNode;
}) {
  const bodyId = useId();

  /** What was last typed into the row's name field; the heading until saved. */
  const [liveLabel, setLiveLabel] = useState<string>();
  const label = liveLabel?.trim() ? liveLabel : heading;

  /** `categories[0]` and its errors agree on the key `categories.0`. */
  const errorPrefix = toFieldKey(path);
  const fieldErrors = useFieldErrors();
  const hasErrors = Object.keys(fieldErrors).some(
    (key) => key === errorPrefix || key.startsWith(`${errorPrefix}.`),
  );

  const isOpen = open || hasErrors;

  /**
   * An open top-level record pins its heading below the admin header while
   * its fields scroll, so however deep the edit goes it stays said *where*
   * the typing is landing. `--admin-header-h` is published, measured, by
   * `AdminHeader`; nested rows scroll normally — two pinned headings would
   * fight over the same edge.
   */
  const headerClass = !isOpen
    ? ""
    : tone === "card"
      ? "sticky top-[var(--admin-header-h,0px)] z-10 rounded-t-2xl border-b border-border/50 bg-card/95 backdrop-blur-md"
      : "border-b border-border/50";

  return (
    <li className={`rounded-2xl ${rowTone[tone]}`}>
      <div className={`flex items-center gap-1 p-1.5 ${headerClass}`}>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={isOpen}
          aria-controls={bodyId}
          className="flex h-10 min-w-0 flex-1 items-center gap-2.5 rounded-xl px-2 text-start transition-colors duration-200 hover:bg-surface/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
        >
          <ChevronDownIcon
            className={`h-4 w-4 shrink-0 text-muted transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
          />

          <span className="truncate text-sm font-bold text-foreground/85">
            {label}
          </span>

          {hasErrors && (
            <span className="shrink-0">
              <span
                aria-hidden="true"
                className="block h-2 w-2 rounded-full bg-cta"
              />
              <span className="sr-only">يحتوي حقولاً بحاجة إلى تصحيح</span>
            </span>
          )}
        </button>

        <div className="flex items-center">
          <button
            type="button"
            onClick={onMoveUp}
            disabled={!onMoveUp}
            aria-label={`نقل ${label} للأعلى`}
            className={iconButtonClass}
          >
            <ChevronDownIcon className="h-4 w-4 rotate-180" />
          </button>

          <button
            type="button"
            onClick={onMoveDown}
            disabled={!onMoveDown}
            aria-label={`نقل ${label} للأسفل`}
            className={iconButtonClass}
          >
            <ChevronDownIcon className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onRemove}
            disabled={!onRemove}
            aria-label={`حذف ${label}`}
            className={dangerIconButtonClass}
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* `hidden`, not unmounted: a collapsed row still submits its fields. */}
      <div id={bodyId} hidden={!isOpen}>
        <div
          className="flex flex-col gap-4 p-3 pt-4 sm:p-4"
          onInput={(event) => {
            if (!labelField) return;

            const target = event.target as HTMLInputElement;
            if (target.name === `${path}.${labelField}`) {
              setLiveLabel(target.value);
            }
          }}
        >
          {children}
        </div>
      </div>
    </li>
  );
}
