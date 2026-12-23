"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

/**
 * The sticky admin chrome, measuring itself so other sticky things can line
 * up under it.
 *
 * An open category pins its heading just below this header while its fields
 * scroll (see ArrayEditor). That offset is this header's *rendered* height —
 * a hardcoded copy would drift the first time the chrome gains a row or a
 * padding — so the real height is observed and published as
 * `--admin-header-h` for anything sticky to consume.
 */
export function AdminHeader({ children }: { children: ReactNode }) {
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = header.current;
    if (!element) return;

    const root = document.documentElement;
    const publish = () =>
      root.style.setProperty("--admin-header-h", `${element.offsetHeight}px`);

    publish();

    /** Wrapping at narrow widths changes the height; the variable follows. */
    const observer = new ResizeObserver(publish);
    observer.observe(element);

    return () => {
      observer.disconnect();
      root.style.removeProperty("--admin-header-h");
    };
  }, []);

  return (
    <header
      ref={header}
      className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-xl"
    >
      {children}
    </header>
  );
}
