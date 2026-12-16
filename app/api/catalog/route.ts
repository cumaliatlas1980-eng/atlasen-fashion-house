import { NextRequest, NextResponse } from "next/server";
import { getLiveCatalog } from "../../lib/catalog";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const allowedCategories = new Set(["women", "unisex"]);

export async function GET(request: NextRequest) {
  const rawCategory = request.nextUrl.searchParams.get("category");
  if (rawCategory && !allowedCategories.has(rawCategory)) {
    return NextResponse.json({ error: "invalid_category" }, { status: 400, headers: { "Cache-Control": "no-store" } });
  }

  const rawSearch = request.nextUrl.searchParams.get("q") ?? "";
  const search = rawSearch.replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, 80);

  try {
    const items = await getLiveCatalog({
      category: rawCategory as "women" | "unisex" | null,
      search: search || null,
      limit: 60
    });
    return NextResponse.json(
      { items, count: items.length, source: "neon-postgresql", salesEnabled: false },
      { headers: { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff", Vary: "Accept" } }
    );
  } catch {
    return NextResponse.json(
      { error: "catalog_temporarily_unavailable" },
      { status: 503, headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" } }
    );
  }
}
