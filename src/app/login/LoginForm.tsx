"use client";

import { useActionState } from "react";
import { signIn, type SignInState } from "@/app/actions/auth";

const fieldClass =
  "h-12 w-full rounded-2xl border border-border bg-card px-4 text-[15px] text-foreground transition-colors duration-200 placeholder:text-muted/70 focus-visible:border-brand/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60";

const labelClass = "block text-sm font-semibold text-foreground/85";

export function LoginForm() {
  const [state, action, pending] = useActionState<SignInState, FormData>(
    signIn,
    undefined,
  );

  return (
    <form action={action} className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <label htmlFor="email" className={labelClass}>
          البريد الإلكتروني
        </label>
        <input
          id="email"
          name="email"
          type="email"
          dir="ltr"
          autoComplete="username"
          required
          className={`${fieldClass} text-start`}
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="password" className={labelClass}>
          كلمة المرور
        </label>
        <input
          id="password"
          name="password"
          type="password"
          dir="ltr"
          autoComplete="current-password"
          required
          className={`${fieldClass} text-start`}
        />
      </div>

      {/* Announced, so a failure is not something only sighted users notice. */}
      <p role="status" aria-live="polite" className="min-h-5 text-sm text-cta">
        {state?.error}
      </p>

      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-13 shrink-0 items-center justify-center gap-2 rounded-full bg-brand-deep px-7 text-base font-semibold tracking-tight text-white shadow-[0_12px_28px_-14px] shadow-brand-deep transition-[background-color,box-shadow,transform] duration-200 ease-out hover:bg-[#93472f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "جارٍ التحقق…" : "تسجيل الدخول"}
      </button>
    </form>
  );
}
