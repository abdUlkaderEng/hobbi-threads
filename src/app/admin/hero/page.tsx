import type { Metadata } from "next";
import { saveHero } from "@/app/admin/actions";
import { EditorForm } from "@/components/admin/EditorForm";
import {
  FieldSet,
  TextAreaField,
  TextField,
} from "@/components/admin/fields";
import { LINK_HINT } from "@/components/admin/hints";
import { PageHeader } from "@/components/admin/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { getContentForEditing } from "@/content/store";
import { requireAdmin } from "@/lib/dal";

export const metadata: Metadata = {
  title: "الواجهة الرئيسية",
  robots: { index: false, follow: false },
};

export default async function HeroEditorPage() {
  await requireAdmin();

  const { hero, version } = await getContentForEditing();

  return (
    <>
      <PageHeader
        title="الواجهة الرئيسية"
        description="النصوص التي تظهر في أعلى الصفحة. الأرقام تُحسب من الأقسام تلقائياً."
      />

      <Panel>
        <EditorForm action={saveHero} version={version}>
          <FieldSet legend="العناوين">
            <TextField
              name="badge"
              label="شريط التعريف"
              defaultValue={hero.badge}
            />
            <TextField
              name="headline"
              label="العنوان الرئيسي"
              defaultValue={hero.headline}
            />
            <TextField
              name="tagline"
              label="العنوان الفرعي"
              defaultValue={hero.tagline}
            />
            <TextAreaField
              name="paragraph"
              label="الوصف"
              rows={5}
              defaultValue={hero.paragraph}
            />
          </FieldSet>

          <FieldSet legend="الأزرار">
            <TextField
              name="primaryCta.label"
              label="الزر الأساسي — النص"
              defaultValue={hero.primaryCta.label}
            />
            <TextField
              name="primaryCta.href"
              label="الزر الأساسي — الرابط"
              hint={LINK_HINT}
              dir="ltr"
              defaultValue={hero.primaryCta.href}
            />
            <TextField
              name="secondaryCta.label"
              label="الزر الثانوي — النص"
              defaultValue={hero.secondaryCta.label}
            />
            <TextField
              name="secondaryCta.href"
              label="الزر الثانوي — الرابط"
              hint={LINK_HINT}
              dir="ltr"
              defaultValue={hero.secondaryCta.href}
            />
          </FieldSet>

          <FieldSet
            legend="الإحصاءات وسطر الثقة"
            description="القيم نفسها تُحسب من عدد الأقسام والأنواع، وهنا تُحرَّر التسميات فقط."
          >
            <TextField
              name="stats.categoriesLabel"
              label="تسمية عدد الأقسام"
              defaultValue={hero.stats.categoriesLabel}
            />
            <TextField
              name="stats.productsLabel"
              label="تسمية عدد الأنواع"
              defaultValue={hero.stats.productsLabel}
            />
            <TextField
              name="trustLine"
              label="سطر الثقة"
              defaultValue={hero.trustLine}
            />
            <TextField
              name="scrollLabel"
              label="نص سهم النزول"
              defaultValue={hero.scrollLabel}
            />
          </FieldSet>
        </EditorForm>
      </Panel>
    </>
  );
}
