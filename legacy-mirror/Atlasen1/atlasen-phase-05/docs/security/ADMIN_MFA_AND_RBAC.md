# Administrator MFA session and RBAC gate

**Status:** fail-closed API guard and permission policy implemented; administrator login/MFA challenge and business-management endpoints remain disabled.

## Session trust requirements

Every protected admin request must present the opaque `atlasen_session` cookie. The API hashes the cookie token and looks up a non-revoked, unexpired server-side session. The linked account must:

- be `ACTIVE` and email-verified;
- have an active `AdminUser` profile and no customer profile;
- have MFA enabled and an MFA enrollment timestamp;
- have a session-level `mfaVerifiedAt` proof no older than 12 hours and no more than 30 seconds in the future.

Untrusted administrator sessions are revoked when encountered. Customer login cannot establish the session proof; the current customer authentication path explicitly rejects administrator profiles and MFA-enabled users.

## Authorization

`@RequireAdminPermissions('namespace.action')` declares the exact permission for each protected route. `AdminPermissionGuard` rejects routes without explicit permission metadata, rejects malformed identifiers, and requires all declared permissions. Hiding a frontend button is not considered authorization.

The session guard loads role assignments and their permission rows from the database. No wildcard permission is supported. Roles and permissions must be granted server-side and should be changed through future audited admin operations.

## Current boundary

- Read-only endpoints currently include `GET /api/v1/admin/security/session` (`admin.session.read`) and `GET /api/v1/admin/returns` (`returns.queue.read`). The returns endpoint is read-only and does not mutate status, create a shipping label or initiate a refund.
- There is no admin password/MFA login, TOTP/WebAuthn enrollment, recovery-code flow or permission-management endpoint. The `returns.queue.read` permission still needs to be assigned through a reviewed server-side RBAC provisioning step.
- No session in the current app flow can satisfy `mfaVerifiedAt`; therefore the admin API remains inaccessible by design.
- `mfaVerifiedAt` must only be set by a future verified MFA challenge handler, never by request body, query string, headers supplied by the browser or administrative UI.
- The additive SQL migration requires the canonical baseline database migration. It has not been applied or Prisma-validated in this environment.

## Acceptance tests still required

PostgreSQL ownership and role-assignment tests, TOTP/WebAuthn challenge tests, replay prevention, recovery-code one-time use, session rotation/revocation, cross-role negative tests, admin audit logging, penetration testing and production key management.

## Step-up MFA for high-impact actions

The permission guard additionally requires an MFA proof no older than five minutes for `payments.refund`, `finance.payout`, `roles.manage`, `security.secrets.rotate`, `integrations.credentials.rotate` and `users.mfa.reset`. Ordinary admin reads use the 12-hour admin-session proof; high-impact operations need fresh step-up evidence. The challenge flow that refreshes this timestamp is not implemented, so these sensitive operations remain unavailable.
