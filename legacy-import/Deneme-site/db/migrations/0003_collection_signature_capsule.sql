-- Align Collection 001 records with the approved signature capsule:
-- hoodie, Star Map Heavy Tee, and architectural panel trouser.
-- The womenswear blazer remains as an additional concept, not a capsule core item.

UPDATE products
SET product_code = 'AT-004-W'
WHERE slug = 'sculpted-tailoring-blazer'
  AND product_code = 'AT-002-W';

INSERT INTO products (
  collection_id, slug, product_code, name, subtitle, description, category, status,
  summary, tag, design_story, material_target, fit_target, signature_details,
  development_note, gsm_target_min, gsm_target_max, target_weight_label, is_concept_only
)
VALUES (
  (SELECT id FROM collections WHERE slug='collection-001'),
  'star-map-heavy-tee', 'AT-002-U', 'Star Map Heavy Tee',
  'Yıldız haritası, sessiz bir grafik diline dönüşüyor.',
  'ANATOMICAL HEART / THE ART OF CONTRAST koleksiyonunun grafik parçası.',
  'unisex', 'concept',
  'Yıldız haritası, sessiz bir grafik diline dönüşüyor.',
  'ASTRAL STUDY',
  'Yıldızlar yönü ve hayalleri, aralarındaki ince çizgiler kişisel yolu temsil eder. Grafik yerleşim yakından fark edilen dengeli bir kompozisyon olarak tasarlanır.',
  'Ağır pamuk jersey; yaklaşık 230 GSM tasarım hedefi. Elyaf kompozisyonu ve gramaj kumaş numunesiyle doğrulanacak.',
  'Boxy-relaxed; dengeli gövde genişliği, rahat kol ve temiz yaka oranı.',
  '["Özgün yıldız haritası ve mikro sembol kompozisyonu","Mat gümüş tonlu ince nakış veya yüksek kaliteli baskı hedefi","Temiz ribana yaka ve güçlendirilmiş omuz dikişi","Özel iç marka etiketi ve hikâye etiketi","Yıkama sonrası çekme ve baskı/nakış dayanım testleri"]'::jsonb,
  'Tasarım konsepti — grafik, kumaş ve numune doğrulaması bekliyor',
  230, 230, 'Yaklaşık 230 GSM hedefi', true
)
ON CONFLICT (slug) DO UPDATE SET
  product_code = EXCLUDED.product_code,
  name = EXCLUDED.name,
  subtitle = EXCLUDED.subtitle,
  description = EXCLUDED.description,
  category = EXCLUDED.category,
  status = EXCLUDED.status,
  summary = EXCLUDED.summary,
  tag = EXCLUDED.tag,
  design_story = EXCLUDED.design_story,
  material_target = EXCLUDED.material_target,
  fit_target = EXCLUDED.fit_target,
  signature_details = EXCLUDED.signature_details,
  development_note = EXCLUDED.development_note,
  gsm_target_min = EXCLUDED.gsm_target_min,
  gsm_target_max = EXCLUDED.gsm_target_max,
  target_weight_label = EXCLUDED.target_weight_label,
  is_concept_only = EXCLUDED.is_concept_only;

INSERT INTO product_media (product_id, media_url, alt_text, media_kind, is_concept_art, sort_order)
SELECT id,
  '/tee-concept.svg',
  'ATLASEN Star Map Heavy Tee için yıldız haritası ve gümüş mikro semboller içeren özgün tasarım illüstrasyonu',
  'image', true, 1
FROM products p
WHERE p.slug='star-map-heavy-tee'
AND NOT EXISTS (
  SELECT 1 FROM product_media m
  WHERE m.product_id=p.id AND m.media_url='/tee-concept.svg'
);

INSERT INTO schema_migrations(version)
VALUES ('0003_collection_signature_capsule')
ON CONFLICT (version) DO NOTHING;
