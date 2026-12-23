import { CategoryMenu } from "@/components/CategoryMenu";
import { JsonLd } from "@/components/JsonLd";
import { SparkIcon } from "@/components/icons";
import { Container } from "@/components/ui/Container";
import { countProducts } from "@/content/derive";
import type { Content } from "@/content/schema";
import { sections, site, siteUrl } from "@/data/site";

/** The catalogue itself: every category, and every type nested under it. */
function buildProductsJsonLd({ categories }: Content) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${siteUrl}/#${sections.products.id}`,
    name: sections.products.name,
    description: sections.products.description,
    inLanguage: site.language,
    numberOfItems: categories.length,
    itemListElement: categories.map((category, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: category.children
        ? {
            "@type": "ProductGroup",
            name: category.title,
            description: category.tagline,
            url: `${siteUrl}/${category.href}`,
            /** Dropped from the JSON when absent, which is the wanted shape. */
            image: category.images?.map((image) => image.url),
            brand: { "@type": "Brand", name: site.name },
            hasVariant: category.children.map((child) => ({
              "@type": "Product",
              name: `${category.title} — ${child.title}`,
              url: `${siteUrl}/${child.href}`,
              image: child.images?.map((image) => image.url),
              brand: { "@type": "Brand", name: site.name },
            })),
          }
        : {
            "@type": "Product",
            name: category.title,
            description: category.tagline,
            url: `${siteUrl}/${category.href}`,
            /** Dropped from the JSON when absent, which is the wanted shape. */
            image: category.images?.map((image) => image.url),
            brand: { "@type": "Brand", name: site.name },
          },
    })),
  };
}

export function Products({ content }: { content: Content }) {
  const { categories } = content;

  return (
    <section
      id="products"
      aria-labelledby="products-title"
      className="relative isolate py-16 sm:py-28"
    >
      <JsonLd data={buildProductsJsonLd(content)} />

      {/* Ambient colour so the glass cards have something to refract.
          Clipping lives here, not on the section, so open cards can overflow. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="glow inset-s-[-6%] top-[6%] h-96 w-96 bg-secondary/30" />
        <div className="glow inset-e-[-8%] bottom-[4%] h-104 w-104 bg-brand/25" />
        <div className="glow inset-s-[40%] bottom-[-18%] h-80 w-80 bg-cta/20" />
      </div>

      <Container>
        <div className="mx-auto max-w-5xl">
          <header className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-secondary/25 bg-secondary-soft/70 px-4 py-1.5 text-[13px] font-semibold text-foreground/80">
              <SparkIcon className="h-4 w-4 text-secondary" />
              {categories.length} أقسام · {countProducts(categories)} نوعاً
            </span>

            <h2
              id="products-title"
              className="mt-5 font-display text-3xl font-black leading-tight tracking-tight sm:text-4xl"
            >
              أقسام المنتجات
            </h2>

            <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-muted sm:text-base sm:leading-8">
              اضغط على أي قسم لعرض الأنواع المتوفرة تحته.
            </p>
          </header>

          <div className="mt-10">
            <CategoryMenu categories={categories} />
          </div>
        </div>
      </Container>
    </section>
  );
}
