"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Category, CtaLink, NavLink } from "@/content/schema";
import {
  categoryIcons,
  ChevronDownIcon,
  CloseIcon,
  MenuIcon,
  PhoneIcon,
} from "@/components/icons";
import { ButtonLink } from "@/components/ui/Button";
import { useBodyScrollLock } from "@/lib/useBodyScrollLock";

type MobileNavProps = {
  links: NavLink[];
  categories: Category[];
  contactCta: CtaLink;
};

export function MobileNav({ links, categories, contactCta }: MobileNavProps) {
  const [open, setOpen] = useState(false);
  const [openCategory, setOpenCategory] = useState<string | null>(null);

  useBodyScrollLock(open);

  useEffect(() => {
    if (!open) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("keydown", onKeyDown);

    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
        className="grid h-11 w-11 place-items-center rounded-2xl border border-border bg-card text-foreground transition-colors duration-200 hover:border-brand/45 hover:text-brand-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
      >
        {open ? (
          <CloseIcon className="h-5 w-5" />
        ) : (
          <MenuIcon className="h-5 w-5" />
        )}
      </button>

      {open && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setOpen(false)}
            className="fixed inset-x-0 bottom-0 top-(--header-height) z-40 bg-foreground/25 backdrop-blur-sm"
          />
          <div
            id="mobile-menu"
            className="animate-menu-in fixed inset-x-0 top-(--header-height) z-50 max-h-[calc(100dvh-var(--header-height))] overflow-y-auto border-b border-border bg-card px-5 pb-8 pt-4 shadow-[0_30px_60px_-30px] shadow-foreground/50"
          >
            <nav aria-label="التنقل الرئيسي">
              <ul className="flex flex-col gap-1">
                {links
                  .filter((link) => !link.hasMegaMenu)
                  .map((link) => (
                    <li key={link.id}>
                      <Link
                        href={link.href}
                        onClick={() => setOpen(false)}
                        className="flex h-12 items-center rounded-2xl px-4 text-base font-medium text-foreground transition-colors duration-200 hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
              </ul>
            </nav>

            <p className="mt-5 px-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
              أقسام المنتجات
            </p>

            <ul className="mt-2 flex flex-col gap-1">
              {categories.map((category) => {
                const Icon = categoryIcons[category.icon];
                const hasChildren = Boolean(category.children?.length);
                const isOpen = openCategory === category.id;

                return (
                  <li key={category.id}>
                    {hasChildren ? (
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={`mobile-${category.id}`}
                        onClick={() =>
                          setOpenCategory(isOpen ? null : category.id)
                        }
                        className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-start transition-colors duration-200 hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
                      >
                        <Icon className="h-5 w-5 shrink-0 text-brand" />
                        <span className="flex-1 text-[15px] font-semibold text-foreground">
                          {category.title}
                        </span>
                        <ChevronDownIcon
                          className={`h-4 w-4 shrink-0 text-muted transition-transform duration-200 ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                    ) : (
                      <Link
                        href={category.href}
                        onClick={() => setOpen(false)}
                        className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 transition-colors duration-200 hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
                      >
                        <Icon className="h-5 w-5 shrink-0 text-brand" />
                        <span className="flex-1 text-[15px] font-semibold text-foreground">
                          {category.title}
                        </span>
                      </Link>
                    )}

                    {hasChildren && (
                      <div
                        id={`mobile-${category.id}`}
                        inert={!isOpen}
                        className={`grid overflow-hidden transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${
                          isOpen
                            ? "grid-rows-[1fr] opacity-100"
                            : "grid-rows-[0fr] opacity-0"
                        }`}
                      >
                        <div className="min-h-0">
                          <ul className="flex flex-wrap gap-2 px-4 pb-3 pt-1">
                            {category.children?.map((child) => (
                              <li key={child.id}>
                                <Link
                                  href={child.href}
                                  onClick={() => setOpen(false)}
                                  className="group/chip inline-flex h-11 items-center gap-2 rounded-xl border border-border bg-surface px-3.5 text-[13px] font-semibold text-foreground/85 transition-colors duration-200 hover:border-brand/45 hover:bg-brand-soft/60 hover:text-brand-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
                                >
                                  <span
                                    aria-hidden="true"
                                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-secondary transition-colors duration-200 group-hover/chip:bg-brand"
                                  />
                                  {child.title}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>

            <ButtonLink
              href={contactCta.href}
              size="lg"
              onClick={() => setOpen(false)}
              className="mt-6 w-full"
            >
              <PhoneIcon className="h-4 w-4" />
              {contactCta.label}
            </ButtonLink>
          </div>
        </>
      )}
    </div>
  );
}
