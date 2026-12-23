import Link from "next/link";
import { signOut } from "@/app/actions/auth";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { AdminNav } from "@/components/admin/AdminNav";
import { Logo } from "@/components/Logo";
import { Container } from "@/components/ui/Container";

/**
 * Chrome only. The session is asserted by each page, never here — a layout
 * does not re-render on navigation and cannot stop a sibling segment from
 * rendering, so an auth check in a layout is decoration, not a gate.
 */
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      {/* Sticky, so switching sections or leaving never needs a scroll up —
          the counterpart of the save bar pinned at the other edge. */}
      <AdminHeader>
        <Container>
          <div className="flex items-center justify-between gap-3 pb-1 pt-3">
            <Logo />

            <div className="flex items-center gap-1.5">
              <Link
                href="/"
                className="inline-flex h-9 items-center rounded-full border border-border bg-card px-4 text-sm font-semibold text-foreground transition-colors duration-200 hover:border-brand/45 hover:bg-brand-soft/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
              >
                عرض الموقع
              </Link>

              <form action={signOut}>
                <button
                  type="submit"
                  className="inline-flex h-9 items-center rounded-full px-3 text-sm font-semibold text-muted transition-colors duration-200 hover:text-cta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
                >
                  تسجيل الخروج
                </button>
              </form>
            </div>
          </div>

          <AdminNav />
        </Container>
      </AdminHeader>

      <main className="flex-1 py-8 sm:py-12">
        <Container className="max-w-3xl">{children}</Container>
      </main>
    </>
  );
}
