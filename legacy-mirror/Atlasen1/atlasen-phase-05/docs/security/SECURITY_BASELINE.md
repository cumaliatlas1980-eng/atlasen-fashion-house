# ATLASEN security baseline

**Baseline date:** 12 December 2026  
**Control references:** OWASP Top 10:2025, OWASP ASVS 5.0.0, NIST SSDF as a lifecycle reference, and WCAG 2.2 AA for accessibility controls that overlap with safe interaction design.

This document is a security design baseline, not a penetration-test certificate. A control is not considered implemented merely because it appears here.

## 1. Current security posture

| Area | Status | Evidence / remaining gate |
|---|---|---|
| API security headers | Partial | Helmet is enabled. API CSP is disabled because the API is not an HTML application; CSP must be configured separately for storefront/admin at the web edge. |
| CORS | Partial | Explicit origin allowlist exists. Production origins and credentialed cross-origin cookie behavior remain to be verified. |
| Request validation | Partial | Global Nest validation pipe is enabled; every DTO/controller must be reviewed. |
| API rate limiting | Partial | Global and selected route-level throttles exist; process-local storage is not shared across replicas. Use shared Redis-compatible storage or centrally enforced WAF/gateway limits before multi-instance production. `TRUST_PROXY_HOPS` now accepts only an explicit bounded hop count; network ingress must still be verified. |
| Database access | Partial | Dedicated database package and readiness query exist; credentials/roles, TLS, pool limits and production network policy are not provisioned. |
| Inventory transaction | Implemented in source; runtime unverified | Serializable transaction, row lock, unique idempotency key, request fingerprint and retry handling; requires PostgreSQL integration tests. |
| Authentication | Partial | Customer session flows and fail-closed admin session validation exist in source; a verified admin MFA challenge/enrollment/recovery flow, session rotation and production verification remain pending. |
| Authorization | Partial, deny-by-default | Admin session and permission guards exist; the read-only returns queue requires an explicit permission. No mutation/business workflow should be enabled until role provisioning, object-level tests and admin MFA are completed. |
| Payment | Disabled | No live payment adapter or merchant credentials. Provider signature/webhook verification not implemented yet. |
| Upload security | Not implemented | Storage integration, image re-encoding, malware scanning, private asset access and signed URLs remain pending. |
| Audit events | Schema prepared | Critical mutation flows must write immutable actor/action/target metadata; access and retention controls pending. |
| Backup/restore | Not implemented | Backup encryption, off-account retention, restore drills and RPO/RTO approval pending. |
| CI supply-chain security | Not implemented | Lockfile, dependency scanning, secret scanning, SAST, container scanning and SBOM generation must be enabled. |

## 2. Threat model scope

Protected assets include customer identity and contact data, addresses, credentials, sessions, order/payment state, gift-card balances, referral rewards, inventory, supplier/production costs, admin permissions, signing secrets, backups and operational logs.

Trust boundaries include:

1. Customer browser to storefront.
2. Storefront/admin to public API.
3. API to PostgreSQL and Redis.
4. API/worker to payment, carrier, email and SMS providers.
5. Admin users to privileged operations.
6. Build pipeline to package registry and production runtime.

For each flow, document STRIDE threats, abuse cases, preconditions, attack impact, preventive and detective controls, owner, test evidence and residual risk. Prioritize broken access control/IDOR, credential attacks, payment spoofing, webhook replay, coupon/referral abuse, inventory race conditions, SSRF, stored/reflected XSS, malicious file uploads, secrets leakage and destructive admin actions.

## 3. Mandatory design controls

### Identity and sessions

- Password hashes: Argon2id with parameters selected and benchmarked for the deployment hardware. Never store raw or reversibly encrypted passwords.
- Require MFA for all privileged accounts. Prefer WebAuthn/passkeys or TOTP; recovery codes must be single-use and hashed at rest.
- Session identifiers must be high entropy, rotated after authentication/privilege changes, revocable, and stored in `Secure`, `HttpOnly`, appropriately configured `SameSite` cookies for browser sessions.
- Store only hashes of bearer session tokens. Do not keep long-lived access or refresh secrets in browser localStorage.
- Apply login, password reset, MFA and verification throttles; risk-based challenges must not replace rate limits.
- Re-authenticate for payout/payment configuration, role changes, mass exports, refunds above a threshold, credential changes and account deletion.

### Authorization

- Default deny. Every server route, service method and resource access must authorize actor, action, object and tenant/market context.
- A hidden button or route middleware is not an authorization control.
- Prevent IDOR through object-level ownership checks and policy tests.
- Enforce separation of duties for refunds, role changes, finance exports and integration-secret changes.
- Administrative access must use dedicated accounts, MFA, short idle timeout and audited sessions.

### API and web application

- Validate all request input against strict schemas, reject unknown properties and bound string, array, number, pagination and body sizes.
- Use parameterized queries/ORM methods; never concatenate user-controlled SQL.
- Encode output by context; sanitize only where user-authored rich HTML is intentionally supported.
- Use CSRF protection for cookie-authenticated state-changing requests; CORS is not CSRF protection.
- Configure production CSP on storefront/admin with nonces or hashes; avoid `unsafe-eval`, broad wildcards and unnecessary third-party script origins.
- Set HSTS only after HTTPS is available on all covered subdomains. Add appropriate `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` and framing controls.
- Keep API docs, debug endpoints, stack traces and health diagnostics from exposing secrets or internal topology in production.
- Add endpoint-specific and identity-aware limits; distribute counters across instances with Redis or an equivalent shared store. The current application storage remains process-local until a shared adapter is configured.
- Configure `TRUST_PROXY_HOPS` only to the exact controlled reverse-proxy hop count; do not trust arbitrary forwarded headers or expose an origin that bypasses the proxy.

### Database and inventory

- Use a dedicated runtime role with only required table/sequence permissions. Use separate migration credentials.
- Require TLS for managed/remote PostgreSQL and restrict network ingress to application/operations networks.
- Store prices as integer minor units or exact Decimal values with explicit currency exponent. Never use IEEE floating point for money.
- Keep order-line product, variant, price, currency, tax and address snapshots for historical accuracy.
- Enforce inventory invariants in the database and transaction layer. All balance mutations require an append-only movement entry and a unique idempotency key.
- Test concurrent reservation, release, sale, return, transfer and stock adjustment operations with real PostgreSQL.

### Payments and provider callbacks

- Do not store PAN/CVV. Prefer provider-hosted/tokenized flows and confirm the actual PCI DSS scope with the acquirer/QSA as applicable.
- The server calculates amount, currency, discount, tax and order eligibility; browser totals are informational only.
- Verify provider callback signatures over the exact raw request body using the provider's documented current algorithm and constant-time comparison where supported.
- Check timestamps, merchant account, amount, currency, order reference and event identifier. Enforce replay defense and idempotent state transitions.
- A browser redirect alone must never mark an order paid. Reconcile provider state server-to-server.
- Never automatically enable live payments from environment variables alone. Use an explicit production feature flag and pre-launch verification gate.

### Webhooks and asynchronous work

- Maintain provider allowlists and secret rotation procedures. Do not trust callback IP alone as authentication.
- Persist webhook event ID, provider, receipt time, verification outcome, processing state and retry count; retain a minimal payload or cryptographic digest according to data minimization policy.
- Use at-least-once job delivery with idempotent consumers, bounded exponential backoff, dead-letter queue and operator replay controls.
- Protect against queue poison messages, unbounded retries and resource exhaustion.

### Media and files

- Treat filenames, extensions and client MIME types as untrusted.
- Enforce allowlisted formats, file size/pixel limits, actual magic-byte detection and re-encoding for raster images.
- Disallow arbitrary SVG/HTML upload for public rendering unless robustly sanitized and served from an isolated origin.
- Store private source assets outside webroot; issue short-lived signed URLs for private content.
- Public CDN URLs must be derived from validated storage keys and an operator-controlled CDN base URL. Never return bucket credentials or private storage keys to the browser.

### Infrastructure and supply chain

- Separate development, staging and production credentials/accounts/networks.
- Run containers as non-root, pin base images, minimize packages, use read-only filesystems where feasible, and drop unnecessary Linux capabilities.
- Protect default branches and release workflows with review, least-privilege CI tokens, protected environments and signed build provenance.
- Generate an SBOM; scan dependencies, licenses, secrets, source code and container images before release.
- Pin package versions through a committed lockfile and review dependency update PRs.
- Do not publish source maps containing secrets or sensitive proprietary code unless access and retention are deliberately controlled.

## 4. Logging and privacy

- Record actor ID, action, target type/ID, event time, outcome, request/correlation ID, and reason for high-impact changes.
- Do not log passwords, access/refresh tokens, payment card data, full authorization headers, session cookies or unnecessary personal data.
- Hash or truncate IP addresses where full retention is not justified; define access and retention periods.
- Separate security logs from customer-facing analytics and marketing identifiers.
- Restrict log access and alert on privilege changes, repeated failures, mass exports, payment anomalies and backup failures.

## 5. Release acceptance gates

No production launch until all applicable gates are supported by evidence:

- Authentication, MFA, recovery, rotation and revocation tests pass.
- Object-level authorization/IDOR test suite passes for every privileged and customer-specific endpoint.
- SAST, dependency, license, secret and container scans have no unresolved critical/high findings.
- DAST and targeted penetration testing have no unresolved critical/high issues; medium findings have documented owners and treatment decisions.
- Payment callback forgery/replay and amount/currency tampering tests pass in provider sandbox.
- Concurrent inventory tests pass against the supported PostgreSQL version.
- Backup restore is demonstrated in an isolated environment; RPO/RTO are measured.
- Security incident runbook, contacts, secrets rotation and customer-notification decision flow are reviewed.
- Production CORS, cookies, CSP, TLS, HSTS, monitoring, trusted proxy chain and distributed rate limits are verified from an external test location.

## 6. Authoritative references

- OWASP Top 10:2025: https://owasp.org/Top10/2025/
- OWASP ASVS 5.0.0: https://owasp.org/www-project-application-security-verification-standard/
- OWASP Cheat Sheet Series: https://cheatsheetseries.owasp.org/
- W3C WCAG 2.2: https://www.w3.org/TR/WCAG22/
- KVKK: https://www.kvkk.gov.tr/
- PCI Security Standards Council: https://www.pcisecuritystandards.org/
