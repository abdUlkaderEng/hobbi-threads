import type { Metadata } from "next";
import { NavigationEditor } from "@/components/admin/NavigationEditor";
import { PageHeader } from "@/components/admin/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { getContentForEditing } from "@/content/store";
import { requireAdmin } from "@/lib/dal";

export const metadata: Metadata = {
  title: "القائمة",
  robots: { index: false, follow: false },
};

export default async function NavigationEditorPage() {
  await requireAdmin();

  const { navigation, version } = await getContentForEditing();

  return (
    <>
      <PageHeader
        title="القائمة"
        description="روابط الشريط العلوي وزر التواصل."
      />

      <Panel>
        <NavigationEditor
          links={navigation.links}
          contactCta={navigation.contactCta}
          version={version}
        />
      </Panel>
    </>
  );
}
