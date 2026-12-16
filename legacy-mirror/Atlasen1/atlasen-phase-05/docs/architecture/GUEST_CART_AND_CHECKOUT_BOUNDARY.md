# Guest cart and checkout boundary

**Snapshot:** 12 December 2026 — source implementation, not runtime acceptance.

## Identity and cookie boundary

- Guest identity is a 256-bit random base64url token in the `atlasen_cart` cookie.
- Cookie is `HttpOnly`, `SameSite=Lax`, `Path=/`, 30-day `Max-Age`, host-only (no `Domain`); `Secure` is added in production.
- Database stores only the SHA-256 digest of the random token in `Cart.anonymousId`; it does not store the browser token.
- Duplicate, malformed, oversized or absent cookie values are rejected and replaced.
- Cart responses always carry `Cache-Control: no-store` and `Pragma: no-cache`.
- Cart mutation endpoints require a browser `Origin` exactly matching `CORS_ALLOWED_ORIGINS`.

The storefront and API should be deployed on the same registrable site (for example, `shop.example.com` and `api.example.com`). The cookie remains host-only to the API host. Cross-site deployment would require a separately reviewed cookie/CORS/CSRF design and must not be solved by casually switching to `SameSite=None`.

## Implemented API

- `GET /api/v1/cart`: create or return the current guest cart.
- `PUT /api/v1/cart/items/:variantId`: set absolute line quantity; retrying is idempotent.
- `DELETE /api/v1/cart/items/:variantId`: remove a line.
- `DELETE /api/v1/cart`: clear all lines.

Each mutation is bounded by DTO validation and a serializable transaction. Variant/product publication and current TR/TRY market price are checked by the API. Stock is read from Turkish warehouses as `onHand - reserved - quarantined`. Per-variant quantity is 1–10; cart caps are 40 lines and 80 total units.

## Explicit non-guarantees

- Adding an item does not reserve stock. This prevents abandoned carts from holding inventory.
- Cart stock and price are advisory/live reads; checkout must revalidate all lines and prices under a transaction.
- A visible `canCheckout` flag is not an authorization or payment decision.
- No order is created by the current cart endpoints.
- Checkout UI remains disabled until order creation, transactional stock reservation, payment intent, signed webhook reconciliation, cancellation/expiry and refund flows are implemented and tested.
- Guest cart is not yet merged with a signed-in customer cart; cross-device cart synchronization is not implemented.

## Required checkout sequence

1. Resolve customer or guest identity and validate the checkout idempotency key.
2. Lock or serialize the cart and relevant inventory balances.
3. Re-read product publication status, market price, currency and saleable stock.
4. Recalculate discounts, shipping, taxes and total on the server; never accept client totals.
5. Create order and immutable order-item/address snapshots.
6. Reserve inventory with a reference to the new order and append an outbox event in the same database transaction.
7. Create a provider payment session through the provider adapter; do not expose card data to ATLASEN servers.
8. Verify provider webhooks against the raw request body and provider signature; enforce replay protection and idempotency.
9. Reconcile payment state and order state; release reservations on timeout/failure/cancellation using exact order references.
10. Emit shipping/email events only after validated order/payment transitions.

## Deployment acceptance

- Migrate the Prisma schema and apply reviewed PostgreSQL constraints.
- Test cookie issuance and persistence in supported browsers over HTTPS.
- Verify exact CORS origins and credentialed requests from storefront to API.
- Test concurrent cart updates and inventory changes against PostgreSQL.
- Test cart expiry cleanup and PII-free operational logs.
- Confirm rate limiting uses shared storage before multi-instance deployment.
