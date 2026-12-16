import { NextRequest, NextResponse } from "next/server";
import { getCatalogProducts } from "@/lib/catalog-repository";
import type { CollectionCategory } from "@/lib/catalog";

export const dynamic = "force-dynamic";

const allowedCategories: CollectionCategory[] = ["women", "men", "unisex"];

export async function GET(request: NextRequest) {
  const rawCategory = request.nextUrl.searchParams.get("category");
  if (rawCategory && !allowedCategories.includes(rawCategory as CollectionCategory)) {
    return NextResponse.json({ error: "invalid_category" }, { status: 400 });
  }

  try {
    const products = await getCatalogProducts(rawCategory as CollectionCategory | undefined);
    return NextResponse.json(
      { items: products, count: products.length },
      { headers: { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } }
    );
  } catch {
    return NextResponse.json(
      { error: "catalog_temporarily_unavailable" },
      { status: 503, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } }
    );
  }
}
