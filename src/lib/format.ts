/** Arabic locale, and the raw value back if it was never a date. */
export function formatTimestamp(iso: string): string {
  const date = new Date(iso);

  if (Number.isNaN(date.getTime())) return iso;

  return new Intl.DateTimeFormat("ar", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(date);
}
