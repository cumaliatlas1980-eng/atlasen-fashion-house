-- Requires the canonical ATLASEN baseline schema and earlier additive migrations.
-- Keeps one immutable checkout request associated with a single order.
-- A mismatch must be rejected by the application; it must never create a second order.

ALTER TABLE "Order"
  ADD COLUMN IF NOT EXISTS "checkoutIdempotencyKey" VARCHAR(120),
  ADD COLUMN IF NOT EXISTS "checkoutRequestFingerprint" VARCHAR(64);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'Order_checkout_idempotency_pair_check'
  ) THEN
    ALTER TABLE "Order"
      ADD CONSTRAINT "Order_checkout_idempotency_pair_check"
      CHECK (
        ("checkoutIdempotencyKey" IS NULL AND "checkoutRequestFingerprint" IS NULL)
        OR
        ("checkoutIdempotencyKey" IS NOT NULL AND "checkoutRequestFingerprint" IS NOT NULL
          AND "checkoutRequestFingerprint" ~ '^[0-9a-f]{64}$'
          AND length("checkoutIdempotencyKey") BETWEEN 8 AND 120)
      );
  END IF;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS "Order_checkoutIdempotencyKey_key"
  ON "Order" ("checkoutIdempotencyKey");

CREATE INDEX IF NOT EXISTS "Order_reservationExpiresAt_status_checkout_idx"
  ON "Order" ("reservationExpiresAt", "status", "createdAt");
