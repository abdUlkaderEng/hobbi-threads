import type { Metadata } from "next";
import { restoreVersion } from "@/app/admin/actions";
import { PageHeader } from "@/components/admin/PageHeader";
import { RestoreButton } from "@/components/admin/RestoreButton";
import { Panel } from "@/components/ui/Panel";
import { getContentForEditing, listHistory } from "@/content/store";
import { requireAdmin } from "@/lib/dal";
import { formatTimestamp } from "@/lib/format";

export const metadata: Metadata = {
  title: "السجل",
  robots: { index: false, follow: false },
};

export default async function HistoryPage() {
  await requireAdmin();

  const [current, history] = await Promise.all([
    getContentForEditing(),
    listHistory(),
  ]);

  return (
    <>
      <PageHeader
        title="السجل"
        description="آخر عشرين نسخة سابقة. الاسترجاع يحفظ النسخة الحالية في السجل أيضاً، فيمكن التراجع عنه بالطريقة نفسها."
      />

      <Panel className="mb-6">
        <p className="text-sm text-muted">
          الإصدار الحالي{" "}
          <span className="font-display text-base font-extrabold text-brand-deep">
            {current.version}
          </span>
          {current.version > 0 && ` — ${formatTimestamp(current.updatedAt)}`}
        </p>
      </Panel>

      {history.length === 0 ? (
        <Panel>
          <p className="text-sm leading-6 text-muted">
            لا توجد نسخ سابقة بعد. تُحفظ النسخة المستبدلة في السجل عند كل حفظ
            بعد الأول.
          </p>
        </Panel>
      ) : (
        <ul className="flex flex-col gap-3">
          {history.map((entry) => (
            <li key={entry.version}>
              <Panel className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-display text-base font-bold tracking-tight">
                    الإصدار {entry.version}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {formatTimestamp(entry.updatedAt)} · {entry.categoryCount}{" "}
                    أقسام
                  </p>
                </div>

                <RestoreButton
                  version={entry.version}
                  action={restoreVersion}
                />
              </Panel>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
