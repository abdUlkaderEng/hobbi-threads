import { HeaderNav } from "@/components/HeaderNav";
import { JsonLd } from "@/components/JsonLd";
import { Logo } from "@/components/Logo";
import { MobileNav } from "@/components/MobileNav";
import { PhoneIcon } from "@/components/icons";
import { ButtonLink } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import type { Content } from "@/content/schema";
import { siteUrl } from "@/data/site";

/** Tells search engines what this site's navigation actually leads to. */
function buildNavigationJsonLd({ navigation, categories }: Content) {
  return {
    "@context": "https://schema.org",
    "@type": "SiteNavigationElement",
    "@id": `${siteUrl}/#navigation`,
    name: [
      ...navigation.links.map((link) => link.label),
      ...categories.map((category) => category.title),
    ],
    url: [
      ...navigation.links.map((link) => `${siteUrl}/${link.href}`),
      ...categories.map((category) => `${siteUrl}/${category.href}`),
    ],
  };
}

export function Header({ content }: { content: Content }) {
  const { navigation, categories } = content;

  return (
    <header className="sticky top-0 z-50">
      <JsonLd data={buildNavigationJsonLd(content)} />
      <div
        aria-hidden="true"
        className="h-1 bg-linear-to-l from-brand via-cta to-secondary"
      />
      <div className="border-b border-border/70 bg-background/75 backdrop-blur-xl">
        <Container>
          <div className="flex h-18 items-center justify-between gap-4">
            <Logo />
            <HeaderNav links={navigation.links} categories={categories} />
            <div className="flex items-center gap-2">
              <ButtonLink
                href={navigation.contactCta.href}
                className="hidden sm:inline-flex"
              >
                <PhoneIcon className="h-4 w-4" />
                {navigation.contactCta.label}
              </ButtonLink>
              <MobileNav
                links={navigation.links}
                categories={categories}
                contactCta={navigation.contactCta}
              />
            </div>
          </div>
        </Container>
      </div>
    </header>
  );
}
