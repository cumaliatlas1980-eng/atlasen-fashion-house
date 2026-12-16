-- Requires the canonical baseline schema and prior additive migrations.
-- No admin login flow is enabled by this migration. A valid MFA proof must only
-- be set by the future verified TOTP/WebAuthn challenge handler.

ALTER TABLE "Session"
  ADD COLUMN IF NOT EXISTS "mfaVerifiedAt" TIMESTAMP(3);

ALTER TABLE "AdminUser"
  ADD COLUMN IF NOT EXISTS "mfaEnrolledAt" TIMESTAMP(3);

CREATE INDEX IF NOT EXISTS "Session_userId_mfaVerifiedAt_idx"
  ON "Session" ("userId", "mfaVerifiedAt");
