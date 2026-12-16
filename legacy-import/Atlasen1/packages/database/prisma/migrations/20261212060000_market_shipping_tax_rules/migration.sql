-- Requires the canonical ATLASEN baseline schema to have been applied first.
-- This migration creates configurable market-specific shipping and tax rules.
-- Rules are intentionally inactive by default; finance/legal approval is required
-- before they can influence a customer-facing checkout total.

ALTER TABLE "Product"
  ADD COLUMN IF NOT EXISTS "taxClassCode" VARCHAR(40);

CREATE TABLE IF NOT EXISTS "MarketShippingRate" (
  "id" UUID NOT NULL,
  "code" VARCHAR(80) NOT NULL,
  "marketCode" VARCHAR(8) NOT NULL,
  "countryCode" VARCHAR(2) NOT NULL,
  "regionCode" VARCHAR(80),
  "postalCodePrefix" VARCHAR(24),
  "currency" VARCHAR(3) NOT NULL,
  "carrierCode" VARCHAR(80),
  "serviceCode" VARCHAR(80) NOT NULL,
  "taxClassCode" VARCHAR(40) NOT NULL,
  "feeMinor" BIGINT NOT NULL,
  "freeShippingThresholdMinor" BIGINT,
  "minimumSubtotalMinor" BIGINT NOT NULL DEFAULT 0,
  "maximumSubtotalMinor" BIGINT,
  "priority" INTEGER NOT NULL DEFAULT 100,
  "isActive" BOOLEAN NOT NULL DEFAULT FALSE,
  "validFrom" TIMESTAMP(3) NOT NULL,
  "validUntil" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "MarketShippingRate_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "MarketShippingRate_fee_nonnegative" CHECK ("feeMinor" >= 0),
  CONSTRAINT "MarketShippingRate_threshold_nonnegative" CHECK ("freeShippingThresholdMinor" IS NULL OR "freeShippingThresholdMinor" >= 0),
  CONSTRAINT "MarketShippingRate_min_nonnegative" CHECK ("minimumSubtotalMinor" >= 0),
  CONSTRAINT "MarketShippingRate_max_valid" CHECK ("maximumSubtotalMinor" IS NULL OR "maximumSubtotalMinor" >= "minimumSubtotalMinor"),
  CONSTRAINT "MarketShippingRate_validity" CHECK ("validUntil" IS NULL OR "validUntil" > "validFrom"),
  CONSTRAINT "MarketShippingRate_priority_nonnegative" CHECK ("priority" >= 0)
);

CREATE INDEX IF NOT EXISTS "MarketShippingRate_market_country_currency_active_valid_idx"
  ON "MarketShippingRate" ("marketCode", "countryCode", "currency", "isActive", "validFrom");
CREATE INDEX IF NOT EXISTS "MarketShippingRate_destination_priority_idx"
  ON "MarketShippingRate" ("marketCode", "countryCode", "regionCode", "postalCodePrefix", "priority");

CREATE TABLE IF NOT EXISTS "MarketTaxRule" (
  "id" UUID NOT NULL,
  "code" VARCHAR(80) NOT NULL,
  "marketCode" VARCHAR(8) NOT NULL,
  "countryCode" VARCHAR(2) NOT NULL,
  "regionCode" VARCHAR(80),
  "postalCodePrefix" VARCHAR(24),
  "taxClassCode" VARCHAR(40) NOT NULL,
  "rateBasisPoints" INTEGER NOT NULL,
  "isInclusive" BOOLEAN NOT NULL DEFAULT TRUE,
  "priority" INTEGER NOT NULL DEFAULT 100,
  "isActive" BOOLEAN NOT NULL DEFAULT FALSE,
  "validFrom" TIMESTAMP(3) NOT NULL,
  "validUntil" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "MarketTaxRule_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "MarketTaxRule_rate_valid" CHECK ("rateBasisPoints" >= 0 AND "rateBasisPoints" <= 100000),
  CONSTRAINT "MarketTaxRule_validity" CHECK ("validUntil" IS NULL OR "validUntil" > "validFrom"),
  CONSTRAINT "MarketTaxRule_priority_nonnegative" CHECK ("priority" >= 0)
);

CREATE INDEX IF NOT EXISTS "MarketTaxRule_market_country_class_active_valid_idx"
  ON "MarketTaxRule" ("marketCode", "countryCode", "taxClassCode", "isActive", "validFrom");
CREATE INDEX IF NOT EXISTS "MarketTaxRule_destination_priority_idx"
  ON "MarketTaxRule" ("marketCode", "countryCode", "regionCode", "postalCodePrefix", "priority");
