import type { Metadata } from "next";
import { Logo } from "@/components/Logo";
import { Container } from "@/components/ui/Container";
import { Panel } from "@/components/ui/Panel";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = {
  title: "تسجيل الدخول",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center py-16">
      <Container className="max-w-md">
        <div className="flex flex-col items-center gap-8">
          <Logo />

          <Panel className="w-full">
            <h1 className="font-display text-2xl font-extrabold tracking-tight">
              لوحة التحكم
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted">
              سجّل الدخول لتعديل محتوى الموقع.
            </p>

            <div className="mt-7">
              <LoginForm />
            </div>
          </Panel>
        </div>
      </Container>
    </main>
  );
}
