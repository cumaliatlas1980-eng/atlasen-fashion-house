import type { MetadataRoute } from "next";

const baseUrl = "https://atlasen-studio-atlasen.vercel.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/studio/", "/api/", "/wishlist"]
    },
    sitemap: `${baseUrl}/sitemap.xml`
  };
}
