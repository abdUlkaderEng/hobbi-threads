"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";
import type { Category } from "@/content/schema";
import {
  categoryIcons,
  ChevronDownIcon,
  ChevronForwardIcon,
} from "@/components/icons";
import { PhotoLightbox } from "@/components/PhotoLightbox";

/** Hover has to feel deliberate, otherwise sweeping the grid flaps the cards open. */
const HOVER_INTENT_MS = 120;

const triggerClass =
  "group/row flex h-full w-full items-start gap-3.5 rounded-2xl p-3 text-start transition-colors duration-200 focus-visible:outline-none focus-visible:inset-ring-2 focus-visible:inset-ring-brand/60";

export function CategoryMenu({ categories }: { categories: Category[] }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (hoverTimer.current) clearTimeout(hoverTimer.current);
    },
    [],
  );

  /** Pointer-driven preview: mouse only, so taps never double-fire with onClick. */
  function previewOnHover(event: PointerEvent, id: string | null) {
    if (event.pointerType !== "mouse") return;
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => setOpenId(id), HOVER_INTENT_MS);
  }

  function toggle(id: string) {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    setOpenId((current) => (current === id ? null : id));
  }

  return (
    <ul
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
      onKeyDown={(event) => {
        if (event.key === "Escape") setOpenId(null);
      }}
    >
      {categories.map((category) => {
        const Icon = categoryIcons[category.icon];
        const children = category.children;
        const isOpen = openId === category.id;
        const panelId = `types-${category.id}`;

        return (
          <li
            key={category.id}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) {
                setOpenId((current) =>
                  current === category.id ? null : current,
                );
              }
            }}
            /* h-40, not h-32: the card had no spare vertical room, and the
               photo link needs a strip of its own rather than sitting on top
               of the tagline. */
            className={`relative h-40 rounded-3xl border bg-linear-to-b p-1.5 shadow-[0_26px_60px_-42px] shadow-foreground/60 backdrop-blur-xl transition-colors duration-300 ${
              isOpen
                ? "z-30 border-brand/30 from-card/75 to-card/45"
                : "border-white/70 from-card/55 to-card/25 hover:border-white/90 hover:from-card/70 hover:to-card/40"
            }`}
          >
            {children ? (
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(category.id)}
                onPointerEnter={(event) => previewOnHover(event, category.id)}
                className={triggerClass}
              >
                <CardBody
                  Icon={Icon}
                  title={category.title}
                  tagline={category.tagline}
                  isOpen={isOpen}
                />
                <span className="mt-0.5 flex shrink-0 items-center gap-1.5">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold transition-colors duration-200 ${
                      isOpen
                        ? "bg-brand text-white"
                        : "bg-brand-soft text-brand-deep"
                    }`}
                  >
                    {children.length}
                  </span>
                  <ChevronDownIcon
                    className={`h-4 w-4 transition-transform duration-300 ${
                      isOpen ? "rotate-180 text-brand" : "text-muted"
                    }`}
                  />
                </span>
              </button>
            ) : (
              <Link
                href={category.href}
                onPointerEnter={(event) => previewOnHover(event, null)}
                className={triggerClass}
              >
                <CardBody
                  Icon={Icon}
                  title={category.title}
                  tagline={category.tagline}
                  isOpen={false}
                />
                <ChevronForwardIcon className="mt-2 h-4 w-4 shrink-0 text-muted transition-transform duration-200 group-hover/row:-translate-x-1 group-hover/row:text-brand motion-reduce:transform-none" />
              </Link>
            )}

            {/* A sibling of the trigger, never a child of it: the card is
                already a button or a link, and interactive elements do not
                nest. Optional, so most cards have nothing here at all. */}
            {category.images && (
              <PhotoLightbox
                images={category.images}
                label={category.title}
                className="absolute bottom-3 z-10 inset-s-4.5"
              />
            )}

            {/* Floats over the neighbouring cards so nothing below ever shifts. */}
            {children && isOpen && (
              <div
                id={panelId}
                className="absolute inset-x-0 top-full px-1.5 pt-1"
              >
                <div className="animate-pop rounded-2xl border border-white/70 bg-card/95 p-2.5 shadow-[0_28px_55px_-24px] shadow-foreground/60 backdrop-blur-xl">
                  <p className="px-1 pb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                    الأنواع المتوفرة
                  </p>
                  <ul className="flex flex-wrap gap-2">
                    {children.map((child) => (
                      /* The chip is already a link, so its photos open from a
                         sibling button — the same no-nesting rule as the card. */
                      <li key={child.id} className="flex items-center gap-1.5">
                        <Link
                          href={child.href}
                          className="group/chip inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card/70 px-3 text-[13px] font-semibold text-foreground/85 transition-colors duration-200 hover:border-brand/45 hover:bg-brand-soft/80 hover:text-brand-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
                        >
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 shrink-0 rounded-full bg-secondary transition-colors duration-200 group-hover/chip:bg-brand"
                          />
                          {child.title}
                        </Link>

                        {child.images && (
                          <PhotoLightbox
                            images={child.images}
                            label={child.title}
                            compact
                          />
                        )}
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
  );
}

type CardBodyProps = {
  Icon: (props: { className?: string }) => React.ReactElement;
  title: string;
  tagline: string;
  isOpen: boolean;
};

function CardBody({ Icon, title, tagline, isOpen }: CardBodyProps) {
  return (
    <>
      <span
        className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl transition-colors duration-200 group-hover/row:bg-brand group-hover/row:text-white ${
          isOpen ? "bg-brand text-white" : "bg-secondary-soft/80 text-secondary"
        }`}
      >
        <Icon className="h-5 w-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="line-clamp-2 min-h-12 text-[15px] font-bold leading-6 text-foreground">
          {title}
        </span>
        <span className="mt-0.5 line-clamp-2 text-xs leading-5 text-muted">
          {tagline}
        </span>
      </span>
    </>
  );
}
