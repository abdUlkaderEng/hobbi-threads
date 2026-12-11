import Link from "next/link";
import { countProducts } from "@/content/derive";
import type { Content } from "@/content/schema";
import { JsonLd } from "@/components/JsonLd";
import { ThreadBackdrop } from "@/components/ThreadBackdrop";
import {
  CheckIcon,
  ChevronDownIcon,
  ChevronForwardIcon,
  PhoneIcon,
  SparkIcon,
} from "@/components/icons";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { heroSectionDescription, sections, site, siteUrl } from "@/data/site";

/** Identity of the site and the business behind it. */
function buildHeroJsonLd({ categories }: Content) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: site.name,
        url: siteUrl,
        slogan: site.tagline,
        description: site.description,
        knowsAbout: categories.map((category) => category.title),
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        name: site.name,
        url: siteUrl,
        inLanguage: site.language,
        description: site.description,
        publisher: { "@id": `${siteUrl}/#organization` },
      },
      {
        "@type": "WebPageElement",
        "@id": `${siteUrl}/#${sections.hero.id}`,
        name: sections.hero.name,
        description: heroSectionDescription(categories),
        isPartOf: { "@id": `${siteUrl}/#website` },
      },
    ],
  };
}

export function Hero({ content }: { content: Content }) {
  const { hero, categories } = content;

  const stats = [
    { value: `${categories.length}`, label: hero.stats.categoriesLabel },
    { value: `${countProducts(categories)}`, label: hero.stats.productsLabel },
  ];

  return (
    <section
      id="home"
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[calc(100svh-var(--header-height))] flex-col overflow-hidden"
    >
      <JsonLd data={buildHeroJsonLd(content)} />
      <ThreadBackdrop />

      <Container className="flex flex-1 flex-col justify-center py-12 sm:py-16">
        <div className="animate-rise mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand/20 bg-brand-soft/70 px-4 py-1.5 text-[13px] font-semibold text-brand-deep">
            <SparkIcon className="h-4 w-4" />
            {hero.badge}
          </span>

          <h1
            id="hero-title"
            className="mt-6 font-display text-5xl font-black leading-tight tracking-tight sm:text-7xl lg:text-8xl"
          >
            <span className="text-gradient inline-block pb-2">
              {hero.headline}
            </span>
          </h1>

          <p className="mt-2 flex items-center justify-center gap-4 font-display text-xl font-bold text-foreground/85 sm:text-2xl">
            <span
              aria-hidden="true"
              className="hidden h-px w-12 bg-linear-to-l from-brand to-transparent sm:block"
            />
            {hero.tagline}
            <span
              aria-hidden="true"
              className="hidden h-px w-12 bg-linear-to-r from-brand to-transparent sm:block"
            />
          </p>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-muted sm:text-lg sm:leading-9">
            {hero.paragraph}
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row sm:flex-wrap">
            <ButtonLink
              href={hero.primaryCta.href}
              size="lg"
              className="w-full sm:w-auto"
            >
              {hero.primaryCta.label}
              <ChevronForwardIcon className="h-4 w-4" />
            </ButtonLink>
            <ButtonLink
              href={hero.secondaryCta.href}
              variant="secondary"
              size="lg"
              className="w-full sm:w-auto"
            >
              <PhoneIcon className="h-4 w-4" />
              {hero.secondaryCta.label}
            </ButtonLink>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-5 border-t border-border pt-7">
            {stats.map((stat) => (
              <div key={stat.label}>
                <div className="font-display text-2xl font-extrabold text-brand-deep">
                  {stat.value}
                </div>
                <div className="mt-0.5 text-xs text-muted">{stat.label}</div>
              </div>
            ))}

            <div
              aria-hidden="true"
              className="hidden h-10 w-px bg-border sm:block"
            />

            <p className="flex items-center gap-2 text-sm font-medium text-foreground/75">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-secondary-soft text-secondary">
                <CheckIcon className="h-3.5 w-3.5" />
              </span>
              {hero.trustLine}
            </p>
          </div>
        </div>
      </Container>

      {/* Points at the next section, not at the CTA — the CTA may well leave the page. */}
      <div className="flex justify-center pb-8">
        <Link
          href={`#${sections.products.id}`}
          className="group flex flex-col items-center gap-2 rounded-full px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted transition-colors duration-200 hover:text-brand-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/60"
        >
          {hero.scrollLabel}
          <ChevronDownIcon className="animate-float h-4 w-4 motion-reduce:animate-none" />
        </Link>
      </div>
    </section>
  );
}
