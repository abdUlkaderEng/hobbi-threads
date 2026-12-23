"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ADMIN_SECTIONS } from "@/lib/routes";

export function AdminNav() {
  const pathname = usePathname();

  return (
    /* One row that scrolls sideways rather than wrapping: on a phone the tabs
       stay tabs instead of stacking into a second header. */
    <nav
      aria-label="أقسام لوحة التحكم"
      className="-mx-5 overflow-x-auto px-5 [scrollbar-width:none] sm:-mx-8 sm:px-8 [&::-webkit-scrollbar]:hidden"
    >
      <ul className="flex w-max gap-1.5 py-2">
        {ADMIN_SECTIONS.map((section) => {
          const isCurrent = pathname === section.href;

          return (
            <li key={section.href}>
              <Link
                href={section.href}
                aria-current={isCurrent ? "page" : undefined}
                className={`inline-flex h-9 items-center whitespace-nowrap rounded-full px-4 text-sm font-semibold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 ${
                  isCurrent
                    ? "bg-brand text-white"
                    : "text-foreground/75 hover:bg-brand-soft/60 hover:text-brand-deep"
                }`}
              >
                {section.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
