# ATLASEN — Phase 03: Catalog, Inventory and Commerce Contracts

**Prepared:** 12 December 2026  
**State:** Source foundations added; database runtime and migrations not yet executed in this environment.

## 1. Architecture decisions

- The platform remains a TypeScript monorepo with separate storefront, operations UI, API and worker applications.
- The backend remains a modular monolith. Domain rules are pure functions; application services coordinate transactions; infrastructure adapters connect PostgreSQL, Redis, payment providers, carriers and object storage.
- PostgreSQL 18 is the conservative database baseline because it is a supported major release with a long support window and compatibility with the stable Prisma ORM 7 line. PostgreSQL 19 exists as of 19 November 2026, but it is not selected until Prisma driver/generator compatibility, hosting support and backup tooling are explicitly verified.
- Prisma ORM 7 is pinned as the stable ORM major for this phase. Prisma ORM 8 remains a release candidate as of this decision date and is not used for production schema changes.
- Node.js engine floor is Node 22.12 to satisfy the current API runtime compatibility matrix; CI and production should run a tested LTS line. Node 24/26 upgrade qualification is a separate compatibility gate.
- Public catalog reads expose only published products and approved public fields. Internal SKU/stock/price rules must not be leaked beyond the necessary product variant response.
- Admin mutation endpoints are not created until backend authentication, server-side authorization, audit logging and step-up controls exist.
- Payment and carrier integration contracts must never return a fake success. A missing merchant account or adapter produces an explicit not-configured/unavailable state.

## 2. Money and pricing invariants

- Currency is an ISO 4217 code validated against the supported market list.
- Monetary values are `BIGINT` minor units in the database and `bigint` in the domain package. No `float` or `double` arithmetic is allowed for prices, tax, discounts, shipping or refunds.
- Each order stores immutable product, SKU, option and address snapshots to preserve what was purchased even if the catalog changes.
- A quote is not a payment authorization. The server recalculates and validates price, inventory, discounts, tax and shipping immediately before creating an order/payment attempt.
- Discount stacking is denied by default. Explicitly approved combinations are modeled as a promotion policy, not a client-supplied flag.
- FX rates, rounding rules, settlement currencies, and any payment-provider conversion fees must be stored with a source and effective timestamp when international selling is activated.

## 3. Inventory invariants

`InventoryBalance` is unique by `(variantId, warehouseId)`, not by `variantId` alone. This is mandatory for multi-warehouse stock.

For each balance:

`available = onHand - reserved - quarantined`

The database transaction must reject any operation that would make `reserved < 0`, `onHand < 0`, `quarantined < 0`, or `reserved + quarantined > onHand`.

Reservation algorithm (transactional):

1. Resolve the variant, market and fulfilment warehouse on the server.
2. Create or find the `(variantId, warehouseId)` balance row.
3. Lock the balance row (`SELECT ... FOR UPDATE`) or use a single conditional `UPDATE` whose predicate checks available quantity.
4. Increment `reserved` only if enough available quantity remains.
5. Insert an immutable inventory movement with a unique idempotency key.
6. Commit only if both the balance update and movement insert succeed.
7. Release a reservation on expiry, payment failure or checkout cancellation using a separate idempotent movement.
8. Convert reserved to sold/fulfilled only after the verified payment event and order-state transition.

A `GET` stock read is informational and is never a reservation. Cart contents do not hold stock by default.

## 4. Checkout and payment state

- A checkout quote has a short-lived server identifier and an immutable calculation snapshot.
- The order and payment attempt are separate aggregates linked by IDs.
- Payment provider callbacks are treated as untrusted until the provider-specific signature/authentication method, event timestamp, event ID and amount/currency/order reference have been verified.
- Webhook events are idempotent using `(provider, providerEventId)`.
- Payment states are monotonic where possible; out-of-order and duplicate events are stored, reconciled and prevented from moving an order backwards.
- A payment success callback must never be trusted solely because the browser returned to a success URL.
- Refunds are initiated from an authorized server-side operation, use provider references, and are idempotent.
- Card number, CVV and raw payment credentials are not stored by ATLASEN.

## 5. Internationalization

Use market configuration, not currency-only conditionals:

- `marketCode`: customer-facing market and legal/fulfilment region.
- `locale`: content language.
- `currency`: display/charge currency.
- `taxJurisdiction`: tax treatment and evidence requirements.
- `shippingZone`: allowed services and delivery promises.
- `priceBook`: effective-dated market prices.
- `paymentProvider`: eligible provider/method configuration.

A user must not change market/currency with a front-end parameter that authorizes a lower price. Market resolution and eligibility are server-validated.

## 6. What is implemented in source now

- Pure money/pricing/checkout quote/referral domain functions.
- A multi-warehouse-capable Prisma schema with product, variants, market prices, customer, carts, orders, payments, refunds/returns, shipments, gift cards, referral, loyalty, support, roles and audit data structures.
- A PostgreSQL connection adapter package using `pg` and Prisma driver adapter.
- API catalog read path from the database.
- Liveness and readiness probes are separated.
- API rate limiting and common HTTP security headers have been added to the API bootstrap.
- An application-level inventory reservation/release service now uses serializable transactions, row locking, idempotency keys and append-only movement records; this is source-only until exercised against PostgreSQL.
- A durable outbox event schema has been added with claim, retry, completion and dead-letter states. No worker runtime or business topic handlers are claimed as implemented yet.

## 7. Not yet implemented / not yet verified

- Prisma schema validation and generated-client build.
- SQL migration generation and a successful database migration.
- Integration tests against a running PostgreSQL 18 instance.
- PostgreSQL integration, rollback and concurrent-request tests for the reservation service.
- Persistent cart and checkout order transaction.
- Customer/admin authentication lifecycle and authorization guard.
- Payment provider's live adapter, merchant account and signed webhook verification.
- Carrier account, label creation and tracking synchronization.
- Email/SMS provider connection.
- Real inventory and payment operations in a deployed environment.

These are explicit gates, not completed features.
