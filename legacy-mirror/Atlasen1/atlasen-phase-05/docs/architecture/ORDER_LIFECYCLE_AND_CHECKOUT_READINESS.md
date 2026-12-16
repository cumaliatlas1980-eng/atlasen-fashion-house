# Order lifecycle and checkout readiness boundary

## What is implemented

- Shared order-state transition policy in `packages/domain/src/order-lifecycle.ts`.
- Shared checkout capability gate in `packages/domain/src/checkout-readiness.ts`.
- `GET /api/v1/checkout/quote`, based on current active cart lines, Turkish market prices and live warehouse availability.
- A storefront checkout preflight page that displays current product subtotal and resolves configured market shipping/tax rules from a destination country, optional region code and postal code.
- Shipping rules support location specificity, cart-subtotal bands and free-shipping thresholds. Tax rules support tax-inclusive/exclusive treatment and per-line rounding using integer minor units.
- Missing/overlapping rules fail closed; the storefront reports shipping/tax diagnostics without exposing rule internals.
- Checkout remains blocked while no approved rule data, transactional order/payment creation and verified payment execution are available.

## What is intentionally not implemented yet

- No order is created by the quote endpoint.
- No stock is reserved by the quote endpoint.
- Shipping and tax are not guessed or defaulted to zero. A final preliminary total is only shown when active shipping and tax rules both resolve successfully.
- The quote remains preliminary and does not guarantee a locked price; a future order endpoint must revalidate all prices and rates inside its own transaction.
- No payment is treated as successful because the browser returns to the success URL.

## Required next controls

1. Add and review the complete PostgreSQL baseline migration.
2. Seed market shipping/tax rules and product tax classes only after accountant/legal approval; current rule tables are inactive by default.
3. Implement a transactional order-creation path with idempotency, cart lock, immutable price/address snapshots and per-warehouse stock allocation.
4. Add a reservation expiry worker and reconcile expired/unknown payment attempts before releasing stock.
5. Execute provider sandbox and signed notification tests, then record formal merchant approval.
6. Enable checkout only when all five capabilities (catalog, inventory, shipping, tax, payment) are positively verified.
