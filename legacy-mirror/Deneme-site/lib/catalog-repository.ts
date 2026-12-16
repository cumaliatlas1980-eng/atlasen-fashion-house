import "server-only";
import { getDatabase } from "@/lib/db";
import {
  productConcepts,
  type CollectionCategory,
  type ProductConcept
} from "@/lib/catalog";

type CatalogRow = {
  slug: string;
  code: string;
  name: string;
  category: string;
  tag: string | null;
  summary: string | null;
  description: string | null;
  design_story: string | null;
  material_target: string | null;
  fit_target: string | null;
  signature_details: string[] | string | null;
  development_note: string | null;
  target_weight_label: string | null;
  gsm_target_min: number | null;
  gsm_target_max: number | null;
  media: { url: string; alt: string }[] | string | null;
};

function categoryLabel(category: string): string {
  switch (category) {
    case "women": return "WOMENSWEAR";
    case "men": return "MENSWEAR";
    case "unisex": return "UNISEX";
    case "accessories": return "ACCESSORIES";
    case "lifestyle": return "LIFESTYLE";
    default: return "ATLASEN";
  }
}

function safeJsonArray<T>(value: T[] | string | null, fallback: T[] = []): T[] {
  if (Array.isArray(value)) return value;
  if (typeof value !== "string") return fallback;
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? parsed as T[] : fallback;
  } catch {
    return fallback;
  }
}

function mapCatalogRow(row: CatalogRow): ProductConcept {
  const fallback = productConcepts.find((item) => item.slug === row.slug);
  const media = safeJsonArray<{ url: string; alt: string }>(row.media, []);
  const signatureDetails = safeJsonArray<string>(row.signature_details, fallback?.signatureDetails ?? []);
  const weight = row.target_weight_label ??
    (row.gsm_target_min && row.gsm_target_max
      ? `${row.gsm_target_min}–${row.gsm_target_max} GSM hedefi`
      : fallback?.targetWeight);

  return {
    slug: row.slug,
    code: row.code,
    name: row.name,
    category: row.category as CollectionCategory,
    categoryLabel: categoryLabel(row.category),
    tag: row.tag ?? fallback?.tag ?? "COLLECTION 001",
    image: media[0]?.url ?? fallback?.image ?? "",
    imageAlt: media[0]?.alt ?? fallback?.imageAlt ?? row.name,
    summary: row.summary ?? fallback?.summary ?? row.name,
    story: row.design_story ?? row.description ?? fallback?.story ?? "",
    materialTarget: row.material_target ?? fallback?.materialTarget ?? "Malzeme bilgisi numune sonrası kesinleştirilecek.",
    fitTarget: row.fit_target ?? fallback?.fitTarget ?? "Kalıp bilgisi ürün numunesiyle doğrulanacak.",
    signatureDetails,
    stage: row.development_note ?? fallback?.stage ?? "Ürün geliştirme aşamasında.",
    targetWeight: weight
  };
}

async function queryCatalog(options: {
  category?: CollectionCategory;
  slug?: string;
} = {}): Promise<ProductConcept[]> {
  const sql = getDatabase();
  if (!sql) {
    const fallback = productConcepts;
    return fallback.filter((item) =>
      (!options.category || item.category === options.category) &&
      (!options.slug || item.slug === options.slug)
    );
  }

  const category = options.category ?? null;
  const slug = options.slug ?? null;

  try {
    const rows = await sql`
    SELECT
      p.slug,
      p.product_code AS code,
      p.name,
      p.category::text AS category,
      p.tag,
      p.summary,
      p.description,
      p.design_story,
      p.material_target,
      p.fit_target,
      p.signature_details,
      p.development_note,
      p.target_weight_label,
      p.gsm_target_min,
      p.gsm_target_max,
      COALESCE((
        SELECT json_agg(
          json_build_object('url', pm.media_url, 'alt', pm.alt_text)
          ORDER BY pm.sort_order
        )
        FROM product_media pm
        WHERE pm.product_id = p.id AND pm.media_kind = 'image'
      ), '[]'::json) AS media
    FROM products p
    LEFT JOIN collections c ON c.id = p.collection_id
    WHERE
      (p.status = 'concept' OR (p.status = 'active' AND p.published_at IS NOT NULL))
      AND (p.collection_id IS NULL OR c.status IN ('concept','active'))
      AND (${category}::text IS NULL OR p.category::text = ${category})
      AND (${slug}::text IS NULL OR p.slug = ${slug})
    ORDER BY COALESCE(c.sort_order, 0), p.product_code
    LIMIT 100
  `;

    return (rows as unknown as CatalogRow[]).map(mapCatalogRow);
  } catch {
    // Public concept pages remain browsable during a temporary database outage.
    // Live price and stock data are not served from this fallback.
    console.warn("[ATLASEN] Catalog database unavailable; using static concept data.");
    return productConcepts.filter((item) =>
      (!options.category || item.category === options.category) &&
      (!options.slug || item.slug === options.slug)
    );
  }
}

export async function getCatalogProducts(category?: CollectionCategory): Promise<ProductConcept[]> {
  return queryCatalog({ category });
}

export async function getCatalogProductBySlug(slug: string): Promise<ProductConcept | null> {
  const products = await queryCatalog({ slug });
  return products[0] ?? null;
}
