import type { Metadata } from "next";
import CatalogClient from "./catalog-client";
import { getCatalogProducts } from "@/lib/catalog-repository";
import type { CollectionCategory } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Collection 001",
  description: "ATLASEN ilk koleksiyonu: kadın ve unisex giyim için özgün tasarım çalışmaları."
};

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{ category?: string }>;
};

export default async function CollectionPage({ searchParams }: Props) {
  const params = await searchParams;
  const category = params.category === "women" || params.category === "unisex" || params.category === "men"
    ? params.category as CollectionCategory
    : undefined;

  const products = await getCatalogProducts(category);
  return <CatalogClient initialCategory={category ?? "all"} products={products} />;
}
