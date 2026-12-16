# ATLASEN Platform — engineering workspace

ATLASEN is being developed as an original, single-brand premium commerce platform. This repository is a staged implementation of the supplied master specification; it is not a finished production store.

## Runtime and toolchain baseline

- Node.js 24 LTS (`.nvmrc` selects the current 24.x patch; minimum 24.15.0 for the Nest 12 CLI/schematics toolchain).
- pnpm 10.24.x with workspaces.
- Next.js 16 storefront and admin applications.
- NestJS 12 REST API.
- PostgreSQL 18 baseline (chosen for current ORM compatibility; evaluate PostgreSQL 19 after the full driver/ORM/deployment matrix is verified).
- Prisma ORM 7 stable line with PostgreSQL driver adapter.
- Redis 8 for queues/caching in local Compose configuration.
- TypeScript strict mode.

## Local setup

1. Install Node.js using `.nvmrc` and enable a compatible pnpm 10 release.
2. Copy `.env.example` to `.env`; replace every local placeholder with unique local-only values.
3. Install dependencies: `pnpm install`.
4. Start services: `docker compose up -d postgres redis`.
5. Generate Prisma client: `pnpm db:generate`.
6. Validate schema: `pnpm db:validate`.
7. Create a development migration after reviewing the schema: `pnpm db:migrate`.
8. Start applications: `pnpm dev`.

Applications: storefront `:3000`, admin `:3001`, API `:4000`. Local development requires Docker and valid environment variables. Never reuse local credentials in staging or production.

## Workspace map

- `apps/storefront`: customer-facing Next.js storefront with `/about` and `/contact` brand/support pages, a Help Center, product-level fit/care/returns guidance, a cursor-paginated delivered-order return centre (20 orders per page), server-authoritative remaining return quantities, enhanced product-specific return request form, customer-safe package tracking, a Help Center at `/help`, controlled SEO indexing and responsive service pages.
- `apps/admin`: operations-console shell; privileged operations remain disabled. API has a fail-closed administrator session and RBAC foundation plus a read-only returns queue and permission-gated inventory health diagnostics, but no admin login/MFA challenge or write/finance/warehouse operations endpoints yet.
- `apps/api`: NestJS API with health, catalogue search, facet and TRY price filters, pagination, inventory, customer session management, guest-cart, preliminary checkout quote, market shipping/tax rule resolution, customer-owned account-data, wishlist, return-request, cookie-consent, customer support ticket, verified-purchase product review, read-only membership, cursor-paginated return-eligible order reads, safe package-tracking projections, private/no-store customer responses, bounded reverse-proxy trust configuration, throttled customer returns/checkout quotes, deny-by-default administrator MFA/RBAC session gate and a read-only, permission-gated return operations queue.
- `apps/worker`: PostgreSQL transactional-outbox dispatcher with leases, `SKIP LOCKED`, exponential retry and dead-letter support; no business-topic handlers are enabled yet.
- `packages/domain`: pure TypeScript business rules, no database or UI dependency; includes geographic shipping-rate resolution, tax-inclusive/exclusive calculations with integer minor units, and deterministic all-or-nothing multi-warehouse allocation.
- `SETUP-KIT`: start-here guide, Bash/PowerShell local bootstrap, read-only PostgreSQL preflight SQL, guarded Prisma baseline generator, product data QA checklist, payment/shipping integration checklists, return-reduction operating playbook and reverse-proxy/rate-limit deployment gate.
- Return experience: per-item reason/condition/note, customer resolution preference, replay-safe idempotency key and fingerprint, customer-visible event timeline, partial-shipment-aware delivered quantities, SKU-level return analytics, and `/returns`, `/fit-guide`, `/care` pages. Return workflow transition evidence rules are unit tested, but admin mutation endpoints, carrier labels, warehouse inspection, restocking and actual refund orchestration are not active.
- `apps/storefront/app/cart`: credentialed guest-cart interface; `/checkout` now performs a live preliminary quote against active prices, warehouse availability and any configured market shipping/tax rules. It still does not create orders or reserve inventory; shipping fulfilment and payment remain disabled until their adapters are verified. Product detail supports customer wishlists, and the account UI exposes the saved variant list, delivered-order return request form, session security controls, customer-owned support ticket conversations, verified-purchase review history and active membership benefits. The global cookie preference panel stores explicit default-deny choices for optional analytics, personalization and marketing purposes. The customer support slice provides bounded plain-text ticket creation/replies, ownership-scoped history and a maximum of ten open tickets; staff inbox, notifications and SLA remain disabled. Product reviews require a delivered order item and remain pending until moderation; public product pages show approved verified reviews only.
- `apps/api/src/modules/customers`: customer-owned address CRUD, order-history read models, ownership scoping and low-PII audit events; corresponding account UI is under `apps/storefront/app/account`; customers can review and revoke their own active sessions at `/api/v1/auth/sessions` and in the account security section.
- `packages/database`: Prisma schema and database client.
- `packages/design-system`: ATLASEN-specific design tokens and base styling.
- `docs/research`: reference-brand register and initial direct-site observations.
- `docs/security`: security baseline and release gates.
- `docs/legal`: Türkiye and international compliance checklist.

## Test and validation commands

- `pnpm test:domain` — pure domain unit tests.
- `scripts/verify-focused.sh` — focused domain, storefront contract and API suites after installing the declared Node/pnpm toolchain and workspace dependencies.
- `pnpm test:worker` — worker retry-policy unit tests.
- `pnpm --filter @atlasen/api test` — API unit tests with Vitest.
- `pnpm db:validate` — Prisma schema validation (after dependencies are installed).
- `pnpm typecheck` — workspace type-check (after dependencies are installed).
- `pnpm build` — workspace production build (after dependencies are installed).

## Payment and shipping safety

Both `PAYMENT_PROVIDER` and `SHIPPING_PROVIDER` default to `disabled`. A PayTR hosted iFrame token adapter and signed notification processor exist in source; only signature-construction/tamper tests have run. Merchant sandbox execution, payment/order creation orchestration, reconciliation and refund tests are outstanding. `PAYTR_TEST_MODE` defaults to test mode. Live token creation additionally requires production mode and `PAYMENT_LIVE_APPROVED=true`, but the API still exposes no order/payment creation endpoint and checkout remains disabled. Shipping/tax resolvers and inactive-by-default Prisma rule models exist; no approved shipping or tax rules are seeded, and carrier live-rating is not connected. Inventory now includes transaction-bound multi-warehouse reserve/release/commit primitives and order checkout idempotency schema fields, but no order-placement endpoint invokes those primitives yet.

## Research coverage

All 78 reference entries from the specification are recorded in `docs/research/REFERENCE_BRAND_REGISTER.csv`. Thirty-nine entries have partial evidence notes; this is not a completed 78-brand audit. Thirty-nine entries remain pending individual review. See `docs/research/REFERENCE_SITE_AUDIT_2026-12-12.md` and research batches 02 and 03.

## Security and legal status

Read `docs/PHASE_19_STATUS.md`, `docs/PHASE_18_STATUS.md`, `docs/PHASE_17_STATUS.md`, `docs/PHASE_16_STATUS.md`, `docs/PHASE_15_STATUS.md`, `docs/architecture/MULTI_WAREHOUSE_RESERVATION_LEDGER.md`, `docs/security/ADMIN_MFA_AND_RBAC.md`, `docs/PHASE_14_STATUS.md`, `docs/architecture/MARKET_SHIPPING_AND_TAX_RULES.md`, `docs/architecture/CATALOG_SEARCH_AND_FILTERS.md`, `docs/architecture/COOKIE_CONSENT.md`, `docs/architecture/WISHLIST.md`, `docs/architecture/CUSTOMER_RETURNS.md`, `docs/architecture/CUSTOMER_SUPPORT.md`, `docs/architecture/PRODUCT_REVIEWS.md`, `docs/architecture/MEMBERSHIP_READ_MODEL.md`, `docs/TEST_REPORT_2026-12-12.md`, `docs/security/WISHLIST_THREAT_MODEL.md`, `docs/security/CUSTOMER_RETURNS_THREAT_MODEL.md`, `docs/security/CUSTOMER_SESSION_MANAGEMENT.md`, `docs/architecture/TRANSACTIONAL_OUTBOX.md`, `docs/security/SECURITY_BASELINE.md`, `docs/legal/TURKEY_AND_INTERNATIONAL_COMPLIANCE_CHECKLIST.md` and `docs/PHASE_STATUS.md`. The admin console and admin login are not enabled; a deny-by-default backend MFA/RBAC gate and a read-only, permission-protected returns queue have been added, but remain inaccessible until admin MFA and RBAC provisioning are implemented. Checkout/payment is disabled, no shipment provider is connected, and the project is not production-ready. Cookie consent is a technical preference-record MVP with a draft policy version; no third-party tracking scripts are enabled and legal review remains mandatory. Guest cart code exists but has not been executed against a migrated PostgreSQL database.

## Security reporting

Do not disclose vulnerabilities publicly. Follow the private reporting route described in `SECURITY.md` once the project repository's security contact is provisioned. Until then, report issues directly to the project owner through a private channel.

## Return experience and fit-data integrity

- Item-level reasons, condition data, customer-selected resolution, replay-safe request idempotency and a serializable transaction with deterministic order-item row locks.
- Customer-visible return event timeline is separated from operational-only event metadata; the first request event is written today, while later status/event writers await the admin workflow.
- Returnable quantities come from carrier-confirmed delivered shipment lines, including partial deliveries; shipment-line allocation cannot exceed ordered quantities under a PostgreSQL trigger.
- Product fit information and variant garment measurements are exposed only when a verification timestamp exists and values pass allowlists/bounds.
- Internal SKU/variant return-demand views use delivered shipment-line quantities, not order quantities. A zero return rate cannot be guaranteed and must not be pursued by obstructing customer rights.

## Developer onboarding

Start with `SETUP-KIT/START-HERE.md`. For a user-friendly environment setup use `SETUP-KIT/scripts/01-local-bootstrap.sh` (Bash) or `SETUP-KIT/scripts/01-local-bootstrap.ps1` (PowerShell). `SETUP-KIT/database/01-DATABASE-START-HERE.md` explains which database path to use. `SETUP-KIT/database/00-postgres-preflight.sql` is a read-only SQL Editor check; the full schema is created from Prisma by the guarded baseline script, not a hand-maintained partial SQL dump.


## Phase 19 release checks

See [`SETUP-KIT/VERIFICATION-CHECKLIST.md`](SETUP-KIT/VERIFICATION-CHECKLIST.md) for first boot, full verification and production release gates. New `/about` and `/contact` pages use only confirmed brand/support information.
