import type { MetadataRoute } from "next";
import { getContent } from "@/content/store";
import { siteUrl } from "@/data/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { updatedAt } = await getContent();

  return [
    {
      url: `${siteUrl}/`,
      /**
       * When the content last changed, rather than when this build happened to
       * run — a timestamp that moves on every deploy tells crawlers nothing.
       */
      lastModified: new Date(updatedAt),
      changeFrequency: "monthly",
      priority: 1,
    },
  ];
}
