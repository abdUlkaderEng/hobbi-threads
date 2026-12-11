/** The title block every admin page opens with. */
export function PageHeader({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <header className="mb-7">
      <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
        {title}
      </h1>
      <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
    </header>
  );
}
