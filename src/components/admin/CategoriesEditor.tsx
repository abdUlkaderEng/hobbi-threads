"use client";

import { saveCategories } from "@/app/admin/actions";
import { createId } from "@/lib/ids";
import type { Category, CategoryChild } from "@/content/schema";
import { ArrayEditor } from "./ArrayEditor";
import { EditorForm } from "./EditorForm";
import { FieldSet, HiddenField, TextField } from "./fields";
import { IconPicker } from "./IconPicker";
import { ImageField } from "./ImageField";
import { LINK_HINT } from "./hints";

/**
 * The catalogue: categories, and the types nested under each one.
 *
 * A category with no types renders as a plain link on the site, and one with
 * types renders as a card that expands — so the inner editor starts empty and
 * is allowed to stay that way.
 */
export function CategoriesEditor({
  categories,
  version,
  canUploadImages,
}: {
  categories: readonly Category[];
  version: number;
  /** Decided on the server, where the storage credentials are visible. */
  canUploadImages: boolean;
}) {
  return (
    <EditorForm action={saveCategories} version={version}>
      <FieldSet
        legend="الأقسام"
        description="الترتيب هنا هو الترتيب على الصفحة وفي قائمة المنتجات."
      >
        <ArrayEditor<Category>
          name="categories"
          initialItems={categories}
          min={1}
          max={24}
          addLabel="إضافة قسم"
          emptyLabel="لا توجد أقسام."
          createItem={() => ({
            id: createId("category"),
            title: "",
            tagline: "",
            href: "",
            icon: "carpet",
          })}
          describeItem={(category, index) =>
            category.title || `قسم ${index + 1}`
          }
          renderItem={(category, path) => (
            <>
              <HiddenField name={`${path}.id`} value={category.id} />

              <TextField
                name={`${path}.title`}
                label="اسم القسم"
                defaultValue={category.title}
              />

              <TextField
                name={`${path}.tagline`}
                label="السطر التعريفي"
                defaultValue={category.tagline}
              />

              <TextField
                name={`${path}.href`}
                label="الرابط"
                hint={LINK_HINT}
                dir="ltr"
                defaultValue={category.href}
              />

              <IconPicker name={`${path}.icon`} defaultValue={category.icon} />

              {/* Optional throughout: no photo submits no fields, so `image`
                  stays absent and the icon above remains what renders. */}
              <ImageField
                name={`${path}.image`}
                value={category.image}
                canUpload={canUploadImages}
              />

              <div className="rounded-2xl bg-surface/60 p-4">
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-muted">
                  الأنواع المتوفرة
                </p>

                <ArrayEditor<CategoryChild>
                  name={`${path}.children`}
                  initialItems={category.children ?? []}
                  max={12}
                  addLabel="إضافة نوع"
                  emptyLabel="بدون أنواع — سيظهر القسم كرابط مباشر."
                  createItem={() => ({
                    id: createId("type"),
                    title: "",
                    href: "",
                  })}
                  describeItem={(child, index) =>
                    child.title || `نوع ${index + 1}`
                  }
                  renderItem={(child, childPath) => (
                    <>
                      <HiddenField
                        name={`${childPath}.id`}
                        value={child.id}
                      />

                      <TextField
                        name={`${childPath}.title`}
                        label="اسم النوع"
                        defaultValue={child.title}
                      />

                      <TextField
                        name={`${childPath}.href`}
                        label="الرابط"
                        hint={LINK_HINT}
                        dir="ltr"
                        defaultValue={child.href}
                      />
                    </>
                  )}
                />
              </div>
            </>
          )}
        />
      </FieldSet>
    </EditorForm>
  );
}
