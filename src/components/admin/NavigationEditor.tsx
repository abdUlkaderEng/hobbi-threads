"use client";

import { saveNavigation } from "@/app/admin/actions";
import type { CtaLink, NavLink } from "@/content/schema";
import { createId } from "@/lib/ids";
import { MEGA_MENU_FIELD } from "@/lib/save-state";
import { ArrayEditor } from "./ArrayEditor";
import { EditorForm } from "./EditorForm";
import { FieldSet, HiddenField, TextField } from "./fields";
import { LINK_HINT } from "./hints";

/**
 * The header: its links, which one opens the products menu, and the contact
 * button.
 *
 * The mega-menu flag is asked for once as a radio group across the whole list
 * rather than as a checkbox per link, because the schema permits exactly one
 * and a per-row checkbox would let someone express a state it would refuse.
 */
export function NavigationEditor({
  links,
  contactCta,
  version,
}: {
  links: readonly NavLink[];
  contactCta: CtaLink;
  version: number;
}) {
  return (
    <EditorForm action={saveNavigation} version={version}>
      <FieldSet
        legend="الروابط"
        description="اختر رابطاً واحداً ليفتح قائمة المنتجات المنسدلة."
      >
        <ArrayEditor<NavLink>
          name="links"
          initialItems={links}
          min={1}
          max={8}
          addLabel="إضافة رابط"
          emptyLabel="لا توجد روابط."
          createItem={() => ({ id: createId("link"), label: "", href: "" })}
          describeItem={(link, index) => link.label || `رابط ${index + 1}`}
          labelField="label"
          renderItem={(link, path) => (
            <>
              <HiddenField name={`${path}.id`} value={link.id} />

              <TextField
                name={`${path}.label`}
                label="النص"
                defaultValue={link.label}
              />

              <TextField
                name={`${path}.href`}
                label="الرابط"
                hint={LINK_HINT}
                dir="ltr"
                defaultValue={link.href}
              />

              <label className="flex items-center gap-2.5 text-sm font-medium text-foreground/80">
                <input
                  type="radio"
                  name={MEGA_MENU_FIELD}
                  value={link.id}
                  defaultChecked={link.hasMegaMenu === true}
                  className="h-4 w-4 accent-brand"
                />
                يفتح قائمة المنتجات المنسدلة
              </label>
            </>
          )}
        />
      </FieldSet>

      <FieldSet legend="زر التواصل">
        <TextField
          name="contactCta.label"
          label="النص"
          defaultValue={contactCta.label}
        />
        <TextField
          name="contactCta.href"
          label="الرابط"
          hint={LINK_HINT}
          dir="ltr"
          defaultValue={contactCta.href}
        />
      </FieldSet>
    </EditorForm>
  );
}
