import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/admin/PageHeader";
import { Panel } from "@/components/ui/Panel";
import { countProducts } from "@/content/derive";
import { getContentForEditing, isContentStoreConfigured } from "@/content/store";
import { requireAdmin } from "@/lib/dal";
import { formatTimestamp } from "@/lib/format";
import { ADMIN_PATH, ADMIN_SECTIONS } from "@/lib/routes";

export const metadata: Metadata = {
  title: "لوحة التحكم",
  robots: { index: false, follow: false },
};

/** Version 0 means the document still comes from the repo, not from a save. */
const NEVER_SAVED = 0;

export default async function AdminPage() {
  const session = await requireAdmin();
  const content = await getContentForEditing();
  const storeReady = isContentStoreConfigured();

  return (
    <>
      <PageHeader
        title="نظرة عامة"
        description={`مُسجّل الدخول باسم ${session.email}`}
      />

      {!storeReady && (
        <Panel className="mb-6 border-cta/40 bg-cta/5">
          <h2 className="font-display text-base font-bold">
            لا يوجد مخزن محتوى مُعد
          </h2>
          <p className="mt-2 text-sm leading-6 text-foreground/80">
            يعرض الموقع المحتوى المبدئي المرفق بالمشروع، وأي محاولة حفظ ستفشل.
            أضِف <code dir="ltr">UPSTASH_REDIS_REST_URL</code> و
            <code dir="ltr"> UPSTASH_REDIS_REST_TOKEN</code> إلى
            <code dir="ltr"> .env.local</code> ثم أعد تشغيل الخادم.
          </p>
        </Panel>
      )}

      <Panel>
        <dl className="grid gap-5 sm:grid-cols-3">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              الأقسام
            </dt>
            <dd className="mt-1 font-display text-2xl font-extrabold text-brand-deep">
              {content.categories.length}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              الأنواع
            </dt>
            <dd className="mt-1 font-display text-2xl font-extrabold text-brand-deep">
              {countProducts(content.categories)}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">
              الإصدار
            </dt>
            <dd className="mt-1 font-display text-2xl font-extrabold text-brand-deep">
              {content.version}
            </dd>
          </div>
        </dl>

        <p className="mt-6 border-t border-border pt-5 text-sm text-muted">
          {content.version === NEVER_SAVED
            ? "لم يُحفظ أي تعديل بعد — المعروض هو المحتوى المبدئي."
            : `آخر حفظ: ${formatTimestamp(content.updatedAt)}`}
        </p>
      </Panel>

      <nav aria-label="المحرّرات" className="mt-6 grid gap-3 sm:grid-cols-2">
        {ADMIN_SECTIONS.filter((section) => section.href !== ADMIN_PATH).map(
          (section) => (
            <Link
              key={section.href}
              href={section.href}
              className="group rounded-3xl border border-border bg-card/60 p-5 transition-colors duration-200 hover:border-brand/45 hover:bg-brand-soft/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
            >
              <span className="font-display text-base font-bold tracking-tight">
                {section.label}
              </span>
              <span className="mt-1 block text-xs text-muted">
                تعديل المحتوى
              </span>
            </Link>
          ),
        )}
      </nav>
    </>
  );
}
