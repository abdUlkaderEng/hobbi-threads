import type { ReactNode } from "react";

/** The frosted card the admin area and the login screen are both built from. */
export function Panel({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-3xl border border-border bg-card/70 p-4 shadow-[0_26px_60px_-42px] shadow-foreground/60 backdrop-blur-xl sm:p-8 ${className}`}
    >
      {children}
    </div>
  );
}
