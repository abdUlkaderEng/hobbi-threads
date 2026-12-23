"use client";

import { saveCategories } from "@/app/admin/actions";
import { createId } from "@/lib/ids";
import type { Category, CategoryChild } from "@/content/schema";
import { ArrayEditor } from "./ArrayEditor";
import { EditorForm } from "./EditorForm";
import { FieldSet, HiddenField, TextField } from "./fields";
import { IconPicker } from "./IconPicker";
import { ImagesField } from "./ImagesField";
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
          labelField="title"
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

              {/* Optional throughout: no photos submit no fields, so `images`
                  stays absent and the icon above remains what renders. */}
              <ImagesField
                name={`${path}.images`}
                label="صور القسم"
                hint="اختيارية. بدون صور يظهر القسم بالأيقونة المختارة أعلاه."
                value={category.images}
                canUpload={canUploadImages}
              />

              {/* A heading and a divider, not another box: the nesting is
                  already told by the indent, and screens are narrow. */}
              <div className="flex flex-col gap-3 border-t border-border/50 pt-4">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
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
                  labelField="title"
                  tone="nested"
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

                      <ImagesField
                        name={`${childPath}.images`}
                        label="صور النوع"
                        hint="اختيارية. تظهر كزر صورة بجانب النوع في القائمة."
                        value={child.images}
                        canUpload={canUploadImages}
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
