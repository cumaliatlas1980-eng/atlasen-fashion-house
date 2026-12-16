import type { MetadataRoute } from "next";
import { products } from "./lib/products";

const siteUrl = "https://atlasen-fashion-house.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "",
    "/collection-001",
    "/journal",
    "/size-guide",
    "/designers",
    "/designers/submit",
    "/privacy"
  ];

  return [
    ...staticRoutes.map((path) => ({
      url: new URL(path, siteUrl).toString(),
      changeFrequency: path === "" ? "weekly" as const : "monthly" as const,
      priority: path === "" ? 1 : 0.7
    })),
    ...products.map((product) => ({
      url: new URL("/products/" + product.slug, siteUrl).toString(),
      changeFrequency: "monthly" as const,
      priority: 0.8
    }))
  ];
}
