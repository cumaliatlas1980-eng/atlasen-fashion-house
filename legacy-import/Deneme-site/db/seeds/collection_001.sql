-- ATLASEN Collection 001 concept records for the staging catalogue.
-- These records are concepts; no variants, stock, prices or checkout offers are created.
INSERT INTO collections (slug, collection_code, name, description, status, season_label, sort_order)
VALUES (
  'collection-001',
  'COL-001',
  'ANATOMICAL HEART — THE ART OF CONTRAST',
  'ATLASEN first collection design studies.',
  'concept',
  '001',
  1
)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  status = EXCLUDED.status,
  sort_order = EXCLUDED.sort_order;

INSERT INTO products (
  collection_id, slug, product_code, name, subtitle, description, category, status,
  summary, tag, design_story, material_target, fit_target, signature_details,
  development_note, gsm_target_min, gsm_target_max, target_weight_label, is_concept_only
)
VALUES (
  (SELECT id FROM collections WHERE slug='collection-001'),
  'anatomical-heart-zip-hoodie', 'AT-001-U', 'Anatomical Heart Zip Hoodie',
  'Dışarıdan yalın. Yakından duygusal, katmanlı ve karakterli.',
  'ANATOMICAL HEART / THE ART OF CONTRAST koleksiyonunun imza parçası.',
  'unisex', 'concept',
  'Dışarıdan yalın. Yakından duygusal, katmanlı ve karakterli.',
  'SIGNATURE STUDY',
  'Anatomik kalp iç dünyayı, yıldızlar yönü ve hayalleri temsil eder. Grafik anlatı, giyilebilir bir silüetin içinde ölçülü biçimde konumlanır.',
  'Ağır gramajlı pamuk fleece; hedef aralık 350–420 GSM. Nihai kompozisyon ve gramaj numune sonrası doğrulanacak.',
  'Relaxed oversized; yüksek yaka ve çift katmanlı kapüşon yapısı.',
  '["Çift katmanlı yüksek yaka-kapüşon konstrüksiyonu","İki yönlü metal fermuar ve özel fermuar ucu hedefi","Bordo iç detay ve özel iç marka etiketi","Yüksek yoğunluklu anatomik kalp nakışı ve mikro yıldızlar","Hareketi destekleyen ergonomik panel dikişleri"]'::jsonb,
  'Tasarım konsepti — numune ve üretim doğrulaması bekliyor',
  350, 420, '350–420 GSM hedefi', true
),
(
  (SELECT id FROM collections WHERE slug='collection-001'),
  'sculpted-tailoring-blazer', 'AT-004-W', 'Sculpted Tailoring Blazer',
  'Terzilikten gelen netlik, modern rahatlıkla yeniden yorumlanıyor.',
  'ATLASEN kadın koleksiyonu için geliştirilen görünüm çalışması.',
  'women', 'concept',
  'Terzilikten gelen netlik, modern rahatlıkla yeniden yorumlanıyor.',
  'CONTEMPORARY CLASSIC',
  'Espresso tonlu üst katman, taş rengi alt parçayla dengelenir; klasik ceket dili daha rahat oranlar ve mimari dikiş çizgileriyle ele alınır.',
  'Kumaş kompozisyonu, yüzey karakteri ve astar seçimi tedarikçi numuneleriyle belirlenecek.',
  'Rahat omuz, dengeli oversized oran ve vücuda baskı yapmayan yapı.',
  '["Mimari dikiş çizgileri ve temiz iç bitiş","Dengeli omuz ve kol oranları","Konforlu hareket alanı","ATLASEN özel iç etiket ve bakım etiketi sistemi"]'::jsonb,
  'Görünüm konsepti — kalıp ve ürün teknik föyü geliştirilecek',
  null, null, null, true
),
(
  (SELECT id FROM collections WHERE slug='collection-001'),
  'architectural-panel-trouser', 'AT-003-U', 'Architectural Panel Trouser',
  'Hareket için tasarlanan rahat geniş paça ve mimari panel dili.',
  'Günlük kullanım, rahat hareket ve belirgin form arasındaki dengeyi araştıran unisex alt grup.',
  'unisex', 'concept',
  'Hareket için tasarlanan rahat geniş paça ve mimari panel dili.',
  'MOVEMENT STUDY',
  'Panel dikişleri yalnızca görsel bir çizgi değil; kalıp ve hareket konforuyla birlikte ele alınacak.',
  'Ağır dokulu kumaş; hedef aralık 300–380 GSM. Elyaf ve apre seçimi kullanım testlerine göre netleşecek.',
  'Relaxed wide-leg; bel, kalça ve paça oranları beden grading testleriyle belirlenecek.',
  '["Ergonomik panel dikişleri","Günlük hareket için rahat kalıp","Dengeli geniş paça ve temiz bitiş","Dayanıklı dikiş ve yıkama testleri"]'::jsonb,
  'Tasarım hedefi — kalıp ve kumaş numunesi bekliyor',
  300, 380, '300–380 GSM hedefi', true
)
ON CONFLICT (slug) DO UPDATE SET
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
  'https://cdn.creativeclaw.co/u/f54c0952/images/ca9f4c41-4028-48bc-8ad0-9cedfe767ef6.jpg',
  'ATLASEN siyah fermuarlı hoodie, bordo kapüşon astarı ve anatomik kalp nakışı tasarım konsepti',
  'image', true, 1
FROM products p
WHERE p.slug='anatomical-heart-zip-hoodie'
AND NOT EXISTS (SELECT 1 FROM product_media m WHERE m.product_id=p.id AND m.media_url='https://cdn.creativeclaw.co/u/f54c0952/images/ca9f4c41-4028-48bc-8ad0-9cedfe767ef6.jpg');

INSERT INTO product_media (product_id, media_url, alt_text, media_kind, is_concept_art, sort_order)
SELECT id,
  'https://cdn.creativeclaw.co/u/f54c0952/images/e0e45cc5-3800-4154-b19d-27f78139f438.jpg',
  'ATLASEN kadın koleksiyonu için espresso ceket ve taş pantolon görünüm konsepti',
  'image', true, 1
FROM products p
WHERE p.slug='sculpted-tailoring-blazer'
AND NOT EXISTS (SELECT 1 FROM product_media m WHERE m.product_id=p.id AND m.media_url='https://cdn.creativeclaw.co/u/f54c0952/images/e0e45cc5-3800-4154-b19d-27f78139f438.jpg');

INSERT INTO product_media (product_id, media_url, alt_text, media_kind, is_concept_art, sort_order)
SELECT id,
  'https://cdn.creativeclaw.co/u/f54c0952/images/b6b6dad7-cc3a-4c08-a1b5-b7d6d1439e59.jpg',
  'ATLASEN unisex zeytin overshirt ve rahat pantolon görünüm konsepti',
  'image', true, 1
FROM products p
WHERE p.slug='architectural-panel-trouser'
AND NOT EXISTS (SELECT 1 FROM product_media m WHERE m.product_id=p.id AND m.media_url='https://cdn.creativeclaw.co/u/f54c0952/images/b6b6dad7-cc3a-4c08-a1b5-b7d6d1439e59.jpg');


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
AND NOT EXISTS (SELECT 1 FROM product_media m WHERE m.product_id=p.id AND m.media_url='/tee-concept.svg');
