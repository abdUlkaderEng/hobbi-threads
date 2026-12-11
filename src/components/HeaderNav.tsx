"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { FocusEvent, KeyboardEvent, PointerEvent } from "react";
import type { Category, NavLink } from "@/content/schema";
import { categoryIcons, ChevronDownIcon } from "@/components/icons";

const linkClass =
  "relative inline-flex h-10 items-center rounded-full px-4 text-[15px] font-medium text-foreground/75 transition-colors duration-200 hover:text-brand-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60";

type HeaderNavProps = {
  links: NavLink[];
  categories: Category[];
};

export function HeaderNav({ links, categories }: HeaderNavProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const isMouse = (event: PointerEvent) => event.pointerType === "mouse";

  function handleKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape" && open) {
      setOpen(false);
      triggerRef.current?.focus();
    }
  }

  function handleBlur(event: FocusEvent<HTMLElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setOpen(false);
    }
  }

  return (
    <nav
      aria-label="التنقل الرئيسي"
      className="relative hidden lg:block"
      onPointerLeave={(event) => isMouse(event) && setOpen(false)}
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
    >
      <ul className="flex items-center gap-1">
        {links.map((link) =>
          link.hasMegaMenu ? (
            <li key={link.id}>
              <button
                ref={triggerRef}
                type="button"
                aria-expanded={open}
                aria-controls="products-mega-menu"
                onClick={() => setOpen((value) => !value)}
                onPointerEnter={(event) => isMouse(event) && setOpen(true)}
                className={`${linkClass} gap-1.5 ${
                  open ? "bg-brand-soft/60 text-brand-deep" : ""
                }`}
              >
                {link.label}
                <ChevronDownIcon
                  className={`h-4 w-4 transition-transform duration-200 ${
                    open ? "rotate-180" : ""
                  }`}
                />
              </button>
            </li>
          ) : (
            <li key={link.id}>
              <Link
                href={link.href}
                onPointerEnter={(event) => isMouse(event) && setOpen(false)}
                className={linkClass}
              >
                {link.label}
              </Link>
            </li>
          ),
        )}
      </ul>

      {open && (
        <div
          id="products-mega-menu"
          className="absolute inset-x-0 top-full z-50 mx-auto w-max max-w-[min(42rem,calc(100vw-4rem))] pt-3"
        >
          <div className="animate-menu-in overflow-hidden rounded-3xl border border-border bg-card/95 p-2 shadow-[0_32px_70px_-40px] shadow-foreground/60 backdrop-blur-xl">
            <p className="px-4 pb-2 pt-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
              أقسام المنتجات
            </p>
            <ul className="grid gap-1 sm:grid-cols-2">
              {categories.map((category) => {
                const Icon = categoryIcons[category.icon];
                return (
                  <li key={category.id}>
                    <Link
                      href={category.href}
                      onClick={() => setOpen(false)}
                      className="group flex gap-3 rounded-2xl p-3 transition-colors duration-200 hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
                    >
                      <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand-deep transition-colors duration-200 group-hover:bg-brand group-hover:text-white">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold text-foreground">
                          {category.title}
                        </span>
                        <span className="mt-0.5 block text-xs leading-5 text-muted">
                          {category.children
                            ? category.children.map((child) => child.title).join(" · ")
                            : category.tagline}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
    </nav>
  );
}
