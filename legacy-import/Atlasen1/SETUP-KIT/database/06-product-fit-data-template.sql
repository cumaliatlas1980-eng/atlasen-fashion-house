-- ATLASEN PRODUCT FIT DATA TEMPLATE
-- Fill only with measurements taken from the actual production sample.
-- Run first in a development database. Do not set fitDataVerifiedAt until QA has signed off.
-- This file is intentionally a template: placeholder values cause an exception.

BEGIN;

DO $$
DECLARE
  v_product_slug TEXT := 'REPLACE_WITH_PRODUCT_SLUG';
  v_revision TEXT := 'REPLACE_WITH_DATA_REVISION';
  v_fit_profile TEXT := NULL;       -- SLIM | REGULAR | RELAXED | OVERSIZED | NULL
  v_stretch_level TEXT := NULL;     -- NONE | LOW | MEDIUM | HIGH | NULL
  v_fabric_weight_gsm INTEGER := NULL; -- actual measured GSM, if available
  v_fit_note TEXT := NULL;          -- customer-facing fit note, not marketing copy
  v_measurement_method TEXT := NULL;-- exact measuring method used
  v_tolerance_mm INTEGER := NULL;   -- measured production tolerance in millimetres
  v_verified_at TIMESTAMP(3) := NULL; -- set only after product/QA verification
  v_updated INTEGER;
BEGIN
  IF v_product_slug = 'REPLACE_WITH_PRODUCT_SLUG' OR v_revision = 'REPLACE_WITH_DATA_REVISION' THEN
    RAISE EXCEPTION 'Replace the product slug and revision before applying this template';
  END IF;
  IF v_verified_at IS NULL THEN
    RAISE EXCEPTION 'Set v_verified_at only after the actual sample has been measured and QA verified';
  END IF;
  IF v_fit_profile IS NOT NULL AND v_fit_profile NOT IN ('SLIM', 'REGULAR', 'RELAXED', 'OVERSIZED') THEN
    RAISE EXCEPTION 'Invalid fit profile code';
  END IF;
  IF v_stretch_level IS NOT NULL AND v_stretch_level NOT IN ('NONE', 'LOW', 'MEDIUM', 'HIGH') THEN
    RAISE EXCEPTION 'Invalid stretch level code';
  END IF;
  IF v_fabric_weight_gsm IS NOT NULL AND v_fabric_weight_gsm NOT BETWEEN 20 AND 2000 THEN
    RAISE EXCEPTION 'Fabric GSM is outside the accepted validation range';
  END IF;
  IF v_tolerance_mm IS NOT NULL AND v_tolerance_mm NOT BETWEEN 0 AND 100 THEN
    RAISE EXCEPTION 'Measurement tolerance is outside the accepted validation range';
  END IF;

  UPDATE "Product"
  SET "fitProfileCode" = v_fit_profile,
      "stretchLevelCode" = v_stretch_level,
      "fabricWeightGsm" = v_fabric_weight_gsm,
      "fitNote" = v_fit_note,
      "measurementMethodNote" = v_measurement_method,
      "measurementToleranceMm" = v_tolerance_mm,
      "fitDataVerifiedAt" = v_verified_at,
      "fitDataRevision" = v_revision
  WHERE "slug" = v_product_slug;
  GET DIAGNOSTICS v_updated = ROW_COUNT;
  IF v_updated <> 1 THEN RAISE EXCEPTION 'Expected exactly one product to be updated; updated %', v_updated; END IF;
END $$;

-- Repeat this UPDATE for each size/SKU after entering real garment measurements.
-- JSON must use centimetres and only these keys are published: chest, waist, hip,
-- length, shoulder, sleeve, inseam, hem, rise. Values are garment dimensions, not body dimensions.
-- UPDATE "ProductVariant" pv
-- SET "garmentMeasurements" = '{"unit":"CM","measurements":{"chest":56.0,"length":69.0}}'::jsonb
-- FROM "Product" p
-- WHERE p."id" = pv."productId"
--   AND p."slug" = 'REPLACE_WITH_PRODUCT_SLUG'
--   AND pv."sku" = 'REPLACE_WITH_ACTUAL_SKU';

-- Review affected row count and product payload in development before committing.
COMMIT;
