import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    /**
     * Category photos are served from Vercel Blob. Scoped to the blob
     * subdomain rather than opened to any host, so the image optimiser cannot
     * be pointed at arbitrary URLs.
     */
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.public.blob.vercel-storage.com",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
