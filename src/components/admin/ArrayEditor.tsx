"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { ChevronDownIcon, CloseIcon } from "@/components/icons";
import { useStructureChange } from "./EditorForm";
import { FieldError, useFieldIssues } from "./fields";

/**
 * Editing a list of records inside a form: add, remove, reorder.
 *
 * Field names are built from the row's *current* position, so the indices the
 * form submits are always contiguous and `expandFormData` reads them back as a
 * proper array. Rows are keyed by id rather than index, which is what lets an
 * uncontrolled input keep the text someone typed when its row moves.
 *
 * Removing every row submits no fields at all for this path, which is how an
 * optional collection becomes absent rather than empty — the distinction the
 * category schema depends on.
 */

type ArrayEditorProps<T extends { id: string }> = {
  /** Field-name prefix, and the key this collection's own errors arrive under. */
  name: string;
  initialItems: readonly T[];
  createItem: () => T;
  /** Row heading, and the subject of its control labels. */
  describeItem: (item: T, index: number) => string;
  renderItem: (item: T, path: string, index: number) => ReactNode;
  addLabel: string;
  emptyLabel: string;
  /** Below this, removing is refused; at `max`, adding is. */
  min?: number;
  max?: number;
};

const controlClass =
  "grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-border bg-card text-muted transition-colors duration-200 hover:border-brand/45 hover:text-brand-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-border disabled:hover:text-muted";

export function ArrayEditor<T extends { id: string }>({
  name,
  initialItems,
  createItem,
  describeItem,
  renderItem,
  addLabel,
  emptyLabel,
  min = 0,
  max,
}: ArrayEditorProps<T>) {
  const [items, setItems] = useState<T[]>(() => [...initialItems]);
  const issues = useFieldIssues(name);
  const onStructureChange = useStructureChange();

  const canAdd = max === undefined || items.length < max;
  const canRemove = items.length > min;

  function move(from: number, to: number) {
    if (to < 0 || to >= items.length) return;

    setItems((current) => {
      const next = [...current];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);

      return next;
    });

    onStructureChange();
  }

  function remove(id: string) {
    setItems((current) => current.filter((item) => item.id !== id));
    onStructureChange();
  }

  function add() {
    setItems((current) => [...current, createItem()]);
    onStructureChange();
  }

  return (
    <div className="flex flex-col gap-4">
      <FieldError issues={issues} />

      {items.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted">
          {emptyLabel}
        </p>
      ) : (
        <ul className="flex flex-col gap-4">
          {items.map((item, index) => {
            const description = describeItem(item, index);

            return (
              <li
                key={item.id}
                className="flex flex-col gap-4 rounded-2xl border border-border/70 bg-card/50 p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-bold text-foreground/85">
                    {description}
                  </p>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => move(index, index - 1)}
                      disabled={index === 0}
                      aria-label={`نقل ${description} للأعلى`}
                      className={controlClass}
                    >
                      <ChevronDownIcon className="h-4 w-4 rotate-180" />
                    </button>

                    <button
                      type="button"
                      onClick={() => move(index, index + 1)}
                      disabled={index === items.length - 1}
                      aria-label={`نقل ${description} للأسفل`}
                      className={controlClass}
                    >
                      <ChevronDownIcon className="h-4 w-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => remove(item.id)}
                      disabled={!canRemove}
                      aria-label={`حذف ${description}`}
                      className={`${controlClass} hover:border-cta/50 hover:text-cta`}
                    >
                      <CloseIcon className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {renderItem(item, `${name}[${index}]`, index)}
              </li>
            );
          })}
        </ul>
      )}

      <div>
        <button
          type="button"
          onClick={add}
          disabled={!canAdd}
          className="inline-flex h-11 items-center rounded-full border border-border bg-card px-5 text-sm font-semibold text-foreground transition-colors duration-200 hover:border-brand/45 hover:bg-brand-soft/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {addLabel}
        </button>
      </div>
    </div>
  );
}
