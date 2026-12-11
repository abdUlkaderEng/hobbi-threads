"use client";

import { useId } from "react";
import {
  categoryIconLabels,
  categoryIcons,
} from "@/components/icons";
import { categoryIconKeys, type CategoryIcon } from "@/content/schema";
import { FieldError, useFieldIssues } from "./fields";

/**
 * Picks one of the glyphs the design system actually ships.
 *
 * A radio group rather than a select, so the choice is made by looking at the
 * icons instead of reading their names — and `categoryIconKeys` drives it, so
 * the picker cannot offer an icon the schema would reject.
 */
export function IconPicker({
  name,
  defaultValue,
}: {
  name: string;
  defaultValue: CategoryIcon;
}) {
  const groupId = useId();
  const issues = useFieldIssues(name);

  return (
    <fieldset className="flex flex-col gap-2">
      <legend id={groupId} className="text-sm font-semibold text-foreground/85">
        الأيقونة
      </legend>

      <div className="flex flex-wrap gap-2">
        {categoryIconKeys.map((icon) => {
          const Icon = categoryIcons[icon];
          const label = categoryIconLabels[icon];

          return (
            <label
              key={icon}
              title={label}
              className="relative grid h-12 w-12 cursor-pointer place-items-center rounded-2xl border border-border bg-card text-muted transition-colors duration-200 hover:border-brand/45 hover:text-brand-deep focus-within:ring-2 focus-within:ring-brand/60 has-checked:border-brand has-checked:bg-brand has-checked:text-white"
            >
              <input
                type="radio"
                name={name}
                value={icon}
                defaultChecked={icon === defaultValue}
                className="absolute inset-0 cursor-pointer appearance-none rounded-2xl"
              />
              <Icon className="pointer-events-none relative h-5 w-5" />
              <span className="sr-only">{label}</span>
            </label>
          );
        })}
      </div>

      <FieldError issues={issues} />
    </fieldset>
  );
}
