# Customer account data boundary

**Snapshot:** 12 December 2026 — source implementation, runtime unverified.

## Identity and ownership

- Every endpoint is guarded by the customer session guard.
- The client does not submit `customerId`; the API derives it from the authenticated session.
- Address mutations additionally require an exact allowlisted `Origin`.
- Address lookup/update/delete queries always include both the address ID and authenticated customer ID.
- Order details are resolved by both order ID and authenticated customer ID; a guessed order ID cannot cross customer boundaries.

## Address behaviour

- Up to 10 saved addresses per customer.
- Required fields on create: first name, last name, ISO 3166-1 alpha-2 country code, city and address line 1.
- Optional phone, district, postal code, second address line, tax number and label.
- Text is trimmed and repeated whitespace is collapsed.
- Address mutations run in serializable transactions with bounded serialization retries.
- First address becomes the default. Selecting a different default is atomic. Unsetting or deleting the default selects a replacement; the only address cannot silently become non-default.
- Create/update/delete writes a low-PII audit event. Address and phone values are not included in audit metadata.

## Order history

- The list returns at most 50 most recent orders belonging to the authenticated customer.
- Detail reads include item snapshots, payments and shipment status.
- Monetary BigInt fields are converted to decimal strings before JSON serialization; they are never converted to floating point.
- No order creation or payment processing is exposed by these read endpoints.

## Not yet implemented

- Customer registration, email verification and password reset.
- Profile edit and phone verification.
- Account cart merge and cross-device cart synchronization.
- Checkout, order creation, cancellations, returns and refunds.
- Customer data export/erasure workflows and complete retention automation.

## Acceptance tests required

- PostgreSQL migration and Prisma Client generation.
- Address CRUD with two customers and explicit cross-customer IDOR attempts.
- Concurrent default-address changes and max-address boundary.
- Order ownership tests with guessed IDs.
- PII-free audit event assertions.
- JSON serialization tests for all money fields.
