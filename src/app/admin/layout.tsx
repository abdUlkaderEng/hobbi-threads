import Link from "next/link";
import { signOut } from "@/app/actions/auth";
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
      <header className="border-b border-border/70 bg-background/75 backdrop-blur-xl">
        <Container>
          <div className="flex flex-wrap items-center justify-between gap-4 py-4">
            <Logo />

            <div className="flex flex-wrap items-center gap-2">
              <AdminNav />

              <Link
                href="/"
                className="inline-flex h-10 items-center rounded-full border border-border bg-card px-4 text-sm font-semibold text-foreground transition-colors duration-200 hover:border-brand/45 hover:bg-brand-soft/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
              >
                عرض الموقع
              </Link>

              <form action={signOut}>
                <button
                  type="submit"
                  className="inline-flex h-10 items-center rounded-full px-4 text-sm font-semibold text-muted transition-colors duration-200 hover:text-cta focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
                >
                  تسجيل الخروج
                </button>
              </form>
            </div>
          </div>
        </Container>
      </header>

      <main className="flex-1 py-10 sm:py-14">
        <Container className="max-w-3xl">{children}</Container>
      </main>
    </>
  );
}
