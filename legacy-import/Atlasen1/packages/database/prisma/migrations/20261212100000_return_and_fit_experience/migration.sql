-- ATLASEN return-experience extension. Apply only after the matching Prisma schema update.
-- Safe for repeated execution on existing Phase 03 databases.
ALTER TABLE "ReturnRequest" ADD COLUMN IF NOT EXISTS "resolutionPreference" VARCHAR(32);
ALTER TABLE "ReturnRequest" ADD COLUMN IF NOT EXISTS "requestIdempotencyKey" VARCHAR(120);
ALTER TABLE "ReturnRequest" ADD COLUMN IF NOT EXISTS "requestFingerprint" VARCHAR(64);
ALTER TABLE "ReturnItem" ADD COLUMN IF NOT EXISTS "reasonCode" VARCHAR(80);
ALTER TABLE "ReturnItem" ADD COLUMN IF NOT EXISTS "conditionCode" VARCHAR(40);
ALTER TABLE "ReturnItem" ADD COLUMN IF NOT EXISTS "customerNote" VARCHAR(500);
CREATE UNIQUE INDEX IF NOT EXISTS "ReturnRequest_requestIdempotencyKey_key"
  ON "ReturnRequest" ("requestIdempotencyKey");
CREATE INDEX IF NOT EXISTS "ReturnRequest_createdAt_idx" ON "ReturnRequest" ("createdAt");
-- Do not add a hard-coded return-window constraint here. Market/product/legal rules are configured separately.

-- Customer-visible return timeline events; private operational notes are stored with customerVisible=false.
CREATE TABLE IF NOT EXISTS "ReturnEvent" (
  "id" UUID PRIMARY KEY,
  "returnRequestId" UUID NOT NULL REFERENCES "ReturnRequest"("id") ON DELETE CASCADE,
  "eventCode" VARCHAR(80) NOT NULL,
  "customerVisible" BOOLEAN NOT NULL DEFAULT FALSE,
  "customerMessage" VARCHAR(500),
  "actorId" VARCHAR(120),
  "metadata" JSONB,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "ReturnEvent_returnRequestId_createdAt_idx" ON "ReturnEvent" ("returnRequestId", "createdAt");
CREATE INDEX IF NOT EXISTS "ReturnEvent_customerVisible_createdAt_idx" ON "ReturnEvent" ("customerVisible", "createdAt");

-- Product fit data. Only fields with fitDataVerifiedAt are published by the API.
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "fitProfileCode" VARCHAR(24);
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "stretchLevelCode" VARCHAR(16);
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "fabricWeightGsm" INTEGER;
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "fitNote" VARCHAR(800);
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "measurementMethodNote" VARCHAR(500);
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "measurementToleranceMm" INTEGER;
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "fitDataVerifiedAt" TIMESTAMP(3);
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "fitDataRevision" VARCHAR(40);
ALTER TABLE "ProductVariant" ADD COLUMN IF NOT EXISTS "garmentMeasurements" JSONB;

-- Lifetime return-demand analytics without customer PII or customer free-text.
-- Requested units are not the same as physically received/refunded units; the names below say so.
CREATE OR REPLACE VIEW "ReturnRequestedRateBySku" AS
WITH delivered AS (
  SELECT oi."skuSnapshot", oi."variantId", SUM(si."quantity")::BIGINT AS "deliveredUnits"
  FROM "ShipmentItem" si
  JOIN "Shipment" s ON s."id" = si."shipmentId"
  JOIN "OrderItem" oi ON oi."id" = si."orderItemId"
  WHERE s."status" = 'DELIVERED'
  GROUP BY oi."skuSnapshot", oi."variantId"
), requested AS (
  SELECT oi."skuSnapshot", oi."variantId", SUM(ri."quantity")::BIGINT AS "requestedUnits"
  FROM "ReturnItem" ri
  JOIN "ReturnRequest" rr ON rr."id" = ri."returnRequestId"
  JOIN "OrderItem" oi ON oi."id" = ri."orderItemId"
  WHERE rr."status" <> 'REJECTED'
  GROUP BY oi."skuSnapshot", oi."variantId"
), received AS (
  SELECT oi."skuSnapshot", oi."variantId", SUM(ri."quantity")::BIGINT AS "receivedOrInspectedUnits"
  FROM "ReturnItem" ri
  JOIN "ReturnRequest" rr ON rr."id" = ri."returnRequestId"
  JOIN "OrderItem" oi ON oi."id" = ri."orderItemId"
  WHERE rr."status" IN ('RECEIVED', 'INSPECTED', 'REFUNDED')
  GROUP BY oi."skuSnapshot", oi."variantId"
)
SELECT d."skuSnapshot", d."variantId", d."deliveredUnits",
       COALESCE(r."requestedUnits", 0) AS "requestedUnits",
       COALESCE(x."receivedOrInspectedUnits", 0) AS "receivedOrInspectedUnits",
       CASE WHEN d."deliveredUnits" = 0 THEN 0
            ELSE ROUND(100.0 * COALESCE(r."requestedUnits", 0) / d."deliveredUnits", 2) END AS "requestedUnitRatePct",
       CASE WHEN d."deliveredUnits" = 0 THEN 0
            ELSE ROUND(100.0 * COALESCE(x."receivedOrInspectedUnits", 0) / d."deliveredUnits", 2) END AS "receivedOrInspectedUnitRatePct"
FROM delivered d
LEFT JOIN requested r ON r."skuSnapshot" = d."skuSnapshot" AND r."variantId" IS NOT DISTINCT FROM d."variantId"
LEFT JOIN received x ON x."skuSnapshot" = d."skuSnapshot" AND x."variantId" IS NOT DISTINCT FROM d."variantId";

CREATE OR REPLACE VIEW "ReturnReasonBySku" AS
SELECT oi."skuSnapshot", oi."variantId",
       COALESCE(ri."reasonCode", rr."reasonCode") AS "reasonCode",
       SUM(ri."quantity")::BIGINT AS "requestedUnits",
       COUNT(DISTINCT rr."id")::BIGINT AS "requestCount"
FROM "ReturnItem" ri
JOIN "ReturnRequest" rr ON rr."id" = ri."returnRequestId"
JOIN "OrderItem" oi ON oi."id" = ri."orderItemId"
WHERE rr."status" <> 'REJECTED'
GROUP BY oi."skuSnapshot", oi."variantId", COALESCE(ri."reasonCode", rr."reasonCode");

REVOKE ALL ON "ReturnRequestedRateBySku" FROM PUBLIC;
REVOKE ALL ON "ReturnReasonBySku" FROM PUBLIC;
