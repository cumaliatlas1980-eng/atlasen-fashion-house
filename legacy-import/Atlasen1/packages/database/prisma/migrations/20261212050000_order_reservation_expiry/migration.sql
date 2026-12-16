-- Requires the canonical ATLASEN baseline schema to have been applied first.
-- The project currently carries a Prisma schema but does not yet have a complete
-- baseline migration; do not run this fragment on a fresh/empty database.
ALTER TABLE "Order"
  ADD COLUMN IF NOT EXISTS "reservationExpiresAt" TIMESTAMP(3);

CREATE INDEX IF NOT EXISTS "Order_reservationExpiresAt_status_idx"
  ON "Order" ("reservationExpiresAt", "status");
