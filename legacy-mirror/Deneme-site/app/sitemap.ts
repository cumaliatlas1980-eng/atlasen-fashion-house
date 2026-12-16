import type { MetadataRoute } from "next";
import { productConcepts } from "@/lib/catalog";

const baseUrl = "https://atlasen-studio-atlasen.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = ["", "/collection", "/size-guide"].map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.9
  }));

  const productRoutes = productConcepts.map((product) => ({
    url: `${baseUrl}/collection/${product.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.75
  }));

  return [...staticRoutes, ...productRoutes];
}
