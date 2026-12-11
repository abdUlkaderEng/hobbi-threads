import type { Metadata } from "next";
import { CategoriesEditor } from "@/components/admin/CategoriesEditor";
import { PageHeader } from "@/components/admin/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { getContentForEditing } from "@/content/store";
import { requireAdmin } from "@/lib/dal";
import { isMediaStorageConfigured } from "@/media/storage";

export const metadata: Metadata = {
  title: "الأقسام",
  robots: { index: false, follow: false },
};

export default async function CategoriesEditorPage() {
  await requireAdmin();

  const { categories, version } = await getContentForEditing();

  return (
    <>
      <PageHeader
        title="الأقسام والأنواع"
        description="أقسام الخيوط وما يتفرّع عنها. الأعداد في الواجهة وبيانات محركات البحث تُحسب من هنا تلقائياً."
      />

      <Panel>
        <CategoriesEditor
          categories={categories}
          version={version}
          canUploadImages={isMediaStorageConfigured()}
        />
      </Panel>
    </>
  );
}
