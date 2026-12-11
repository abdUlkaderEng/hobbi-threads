import type { MetadataRoute } from "next";
import { ADMIN_PATH, LOGIN_PATH } from "@/lib/routes";
import { siteUrl } from "@/data/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      /** Belt and braces: both routes also send `noindex` in their metadata. */
      disallow: [ADMIN_PATH, LOGIN_PATH],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
