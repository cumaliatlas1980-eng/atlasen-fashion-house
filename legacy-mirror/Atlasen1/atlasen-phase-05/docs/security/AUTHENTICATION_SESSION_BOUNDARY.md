# Customer authentication — implemented boundary

## Enabled now

- Password sign-in only for a pre-existing user whose status is `ACTIVE`, email verification timestamp is set, and customer profile exists.
- Password hashes must be Argon2id PHC strings. A cryptographically random process-local Argon2id dummy hash is generated once and verified for missing/unsupported hashes to reduce basic account-enumeration timing differences. Stored PHC parameters are bounded before verification to limit malicious memory/time settings.
- Admin profiles are rejected from the customer authentication endpoint. Accounts marked as MFA-enabled are also rejected until an actual MFA challenge/recovery flow exists.
- A 256-bit random opaque session token is issued. Only its SHA-256 digest is stored in `Session.tokenHash`.
- Session lifetime is seven days; the cookie is `HttpOnly`, `SameSite=Lax`, `Path=/`, and gains `Secure` in production. No cookie `Domain` is set.
- `SESSION_SECRET` (minimum 32 UTF-8 bytes, not a known placeholder) HMACs the source IP before it is stored. Raw IP is not persisted by this flow.
- Session lookup checks revocation, expiry, user status, verified email, customer profile, admin profile and MFA flag. Individual session logout and all-session revocation are supported.
- State-changing customer auth routes require an exact `Origin` match against `CORS_ALLOWED_ORIGINS`.
- Login has an endpoint-specific limit of five attempts per minute on top of the global throttle. Express proxy trust is configured only from `TRUST_PROXY_HOPS`, a strict integer from 0 to 5, defaulting to 0.
- The customer storefront calls only the configured public API origin with `credentials: include`; CSP `connect-src`, API CORS allowlist and the strict Origin guard are aligned. Browser IP-based throttling therefore operates at the API boundary rather than collapsing all customers behind a server-side BFF.

## Not implemented; must not be implied

- Registration, email verification delivery, password reset, change-password workflow.
- MFA enrollment/challenge/recovery, passkeys/WebAuthn, administrator authentication.
- Refresh/rotation of session credentials, per-device session management UI and notification of new sign-ins.
- Distributed/shared rate-limit storage. The current Nest throttler storage is process-local; multi-instance production needs shared storage and a verified trusted proxy chain. The hop-count parser is implemented, but operators must set it only after confirming the ingress topology.
- Customer ownership policy for cart/order/address/wishlist endpoints. These mutation endpoints are not exposed.
- Security review and integration tests against a live PostgreSQL instance.

## Deployment constraints

- Storefront and API should be deployed on the same registrable site (for example, `shop.example.com` and `api.example.com`) so the host-only `SameSite=Lax` cookie is sent on credentialed cross-origin requests. Avoid cross-site hosting unless a reviewed `SameSite=None; Secure` and CSRF design is introduced.
- `STOREFRONT_URL`, `API_URL`, and `CORS_ALLOWED_ORIGINS` must match real canonical origins. Production API upstream must use HTTPS.
- Do not copy `.env.example` secrets into production. Generate a unique secret with a cryptographically secure random generator and rotate under an approved procedure.
- Login endpoints must remain behind WAF/bot controls and abuse monitoring; process-local throttling is not sufficient for a multi-instance deployment. See `SETUP-KIT/security/PROXY-AND-RATE-LIMIT.md`.
