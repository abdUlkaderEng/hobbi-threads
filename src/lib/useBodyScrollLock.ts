import { useEffect } from "react";

/**
 * Stops the page behind an overlay from scrolling while it is open.
 *
 * Restores whatever was there before rather than clearing the property, so one
 * overlay closing cannot unlock the page for another still open behind it.
 */
export function useBodyScrollLock(locked: boolean): void {
  useEffect(() => {
    if (!locked) return;

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previous;
    };
  }, [locked]);
}
