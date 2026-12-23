/**
 * The few looks shared by more than one admin control, spelled once.
 *
 * Only genuinely shared styles belong here — a component's own look stays in
 * the component, where changing it cannot surprise another file.
 */

/** Ghost icon button: row controls, remove buttons — quiet until hovered. */
export const iconButtonClass =
  "grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted transition-colors duration-200 hover:bg-surface/80 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent disabled:hover:text-muted";

/** The same button when what it does takes something away. */
export const dangerIconButtonClass = `${iconButtonClass} hover:bg-cta/10 hover:text-cta`;
