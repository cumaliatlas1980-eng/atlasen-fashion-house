import type { Metadata } from "next";
import WishlistClient from "./wishlist-client";
import { getCatalogProducts } from "@/lib/catalog-repository";

export const metadata: Metadata = {
  title: "Favorilerim",
  description: "ATLASEN tasarımlarından kişisel favori listen."
};

export const dynamic = "force-dynamic";

export default async function WishlistPage() {
  const products = await getCatalogProducts();
  return <WishlistClient products={products} />;
}
