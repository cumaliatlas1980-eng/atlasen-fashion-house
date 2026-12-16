import "server-only";
import { getReadOnlyDatabase } from "./db";
import type { AtlasenProduct } from "./products";

type DatabaseCatalogRow = {
  slug: string;
  product_code: string;
  name: string;
  category: string;
  summary: string | null;
  design_story: string | null;
  material_target: string | null;
  fit_target: string | null;
  signature_details: unknown;
  development_note: string | null;
  target_weight_label: string | null;
  gsm_target_min: number | null;
  gsm_target_max: number | null;
  media_alt: string | null;
  status: string;
  is_concept_only: boolean;
};

const localImages: Record<string, { src: string; alt: string }> = {
  "anatomical-heart-zip-hoodie": { src: "/images/atlasen-anatomical-heart-detail.jpg", alt: "Siyah yüksek yakalı hoodie üzerinde bordo anatomik kalp nakışı konsepti" },
  "star-map-heavy-tee": { src: "/images/atlasen-star-map-tee.jpg", alt: "Siyah tişört üzerinde minimal yıldız haritası konsepti" },
  "architectural-panel-trouser": { src: "/images/atlasen-architectural-trouser.jpg", alt: "Koyu antrasit geniş paça pantolon ve ergonomik panel dikişleri konsepti" },
  "sculpted-tailoring-blazer": { src: "/images/atlasen-women-sculpted-tailoring.jpg", alt: "Kadın koleksiyonu için mimari kesimli espresso ceket konsepti" }
};

function stringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string").slice(0, 24);
}

function targetWeight(row: DatabaseCatalogRow): string | null {
  if (row.target_weight_label) return row.target_weight_label;
  if (row.gsm_target_min && row.gsm_target_max) {
    return row.gsm_target_min === row.gsm_target_max
      ? String(row.gsm_target_min) + " GSM hedefi"
      : String(row.gsm_target_min) + "–" + String(row.gsm_target_max) + " GSM hedefi";
  }
  if (row.gsm_target_min) return String(row.gsm_target_min) + " GSM alt hedefi";
  return null;
}

function mapRow(row: DatabaseCatalogRow): AtlasenProduct & { status: string; isConceptOnly: boolean; canPurchase: boolean } {
  const image = localImages[row.slug] ?? { src: "/images/atlasen-campaign-hero.jpg", alt: "ATLASEN Collection 001 tasarım konsepti" };
  const summary = row.summary?.trim() || row.design_story?.trim() || "ATLASEN Collection 001 tasarım kaydı.";
  return {
    slug: row.slug,
    code: row.product_code,
    name: row.name,
    category: row.category === "women" ? "WOMENSWEAR" : "UNISEX",
    summary,
    story: row.design_story?.trim() || summary,
    image: image.src,
    imageAlt: row.media_alt?.trim() || image.alt,
    targetWeight: targetWeight(row),
    materialTarget: row.material_target?.trim() || "Malzeme kompozisyonu numune ve tedarik doğrulamasıyla belirlenecek.",
    fitTarget: row.fit_target?.trim() || "Kalıp ve beden ölçüleri fiziksel numune sonrasında doğrulanacak.",
    details: stringArray(row.signature_details),
    developmentNote: row.development_note?.trim() || "Ürün geliştirme ve numune doğrulaması bekleniyor.",
    status: row.status,
    isConceptOnly: row.is_concept_only,
    canPurchase: false
  };
}

async function queryCatalog(input: { slug?: string | null; category?: "women" | "unisex" | null; search?: string | null; limit?: number } = {}) {
  const sql = getReadOnlyDatabase();
  const slug = input.slug?.trim() || null;
  const category = input.category ?? null;
  const search = input.search?.trim().slice(0, 80) || null;
  const limit = Math.max(1, Math.min(input.limit ?? 50, 60));

  const rows = await sql`
    SELECT p.slug, p.product_code, p.name, p.category::text AS category,
      COALESCE(NULLIF(p.summary, ''), NULLIF(p.subtitle, ''), p.description) AS summary,
      COALESCE(NULLIF(p.design_story, ''), p.description) AS design_story,
      p.material_target, p.fit_target, p.signature_details, p.development_note,
      p.target_weight_label, p.gsm_target_min, p.gsm_target_max,
      p.status::text AS status, p.is_concept_only, media.alt_text AS media_alt
    FROM public.products AS p
    LEFT JOIN LATERAL (
      SELECT pm.alt_text FROM public.product_media AS pm
      WHERE pm.product_id = p.id
      ORDER BY pm.sort_order ASC, pm.created_at ASC LIMIT 1
    ) AS media ON TRUE
    WHERE
      (p.status::text = 'concept' OR (p.status::text = 'active' AND p.published_at IS NOT NULL))
      AND (${slug}::text IS NULL OR p.slug = ${slug})
      AND (${category}::text IS NULL OR p.category::text = ${category})
      AND (
        ${search}::text IS NULL
        OR strpos(lower(concat_ws(' ', p.name, p.product_code, p.summary, p.subtitle, p.description, p.design_story)), lower(${search})) > 0
      )
    ORDER BY p.product_code ASC
    LIMIT ${limit}
  ` as unknown as DatabaseCatalogRow[];

  return rows.map(mapRow);
}

export async function getLiveCatalog(options: { category?: "women" | "unisex" | null; search?: string | null; limit?: number } = {}) {
  return queryCatalog(options);
}

export async function getLiveProduct(slug: string) {
  if (!/^[a-z0-9-]{1,180}$/.test(slug)) return null;
  const rows = await queryCatalog({ slug, limit: 1 });
  return rows[0] ?? null;
}
