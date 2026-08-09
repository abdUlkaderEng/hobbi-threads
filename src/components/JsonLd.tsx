/**
 * Renders a schema.org graph as JSON-LD.
 * `<` is escaped because JSON.stringify does not sanitise HTML-injection payloads.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
