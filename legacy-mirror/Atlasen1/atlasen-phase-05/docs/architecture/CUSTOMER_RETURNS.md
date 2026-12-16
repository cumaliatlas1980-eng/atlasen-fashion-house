# Customer return requests and delivered-line accounting

**Status:** Customer-owned request creation, line-level return detail, delivered-shipment quantity checks and customer-visible request history exist in source. PostgreSQL runtime, operational state writers, provider workflows and market-specific legal policy are not yet verified or active.

## Customer API

- `GET /api/v1/customers/me/returns`
- `POST /api/v1/customers/me/returns`

The customer ID is derived from the authenticated session. The order must belong to that customer and contain at least one shipment marked `DELIVERED`. The selected `OrderItem` lines must belong to that order and must have `ShipmentItem` rows attached to a delivered shipment. An order may be partially delivered: only the physically delivered line quantities are returnable; an unshipped sibling line remains unavailable.

## Administrator read-only queue

- `GET /api/v1/admin/returns?status=REQUESTED&page=1&pageSize=20`
- Requires an active admin session, a verified MFA proof and the explicit `returns.queue.read` permission.
- Status filters and pagination are strictly allowlisted/bounded. The queue is read-only: it does not decide eligibility, change status, create carrier labels or trigger refunds. The admin login/MFA challenge and role permission provisioning are still pending, so it is not operationally accessible yet.

## Return detail

- Per-line reason taxonomy: `WRONG_SIZE`, `QUALITY_ISSUE`, `DAMAGED_ITEM`, `INCORRECT_ITEM`, `COLOR_DIFFERENT`, `MATERIAL_EXPECTATION`, `DESCRIPTION_MISMATCH`, `CHANGED_MIND`, `OTHER`.
- Per-line product condition, bounded customer note, and customer-selected preference (`EXCHANGE`, `STORE_CREDIT`, `REFUND`).
- Customer preference is only an intent; it is not an approval, promise, waiver or refund instruction.
- Request notes are Unicode-normalized, control characters removed and bounded independently per line and request.
- A required `Idempotency-Key` and canonical SHA-256 request fingerprint make identical retries replay-safe and reject a changed payload on the same key.

## Concurrency and quantity accounting

The service uses a serializable database transaction and locks selected `OrderItem` rows in stable ID order before reading existing return quantities. This avoids two concurrent requests consuming the same eligible delivered quantity. The backend quantity check is based on the sum of `ShipmentItem.quantity` for shipments marked `DELIVERED`, less previously requested non-rejected quantities. This is still subject to PostgreSQL concurrency/integration tests before production use.

Shipment allocations themselves are guarded in two places: a pure API preflight policy validates positive quantities, unique lines, and no over-allocation; a PostgreSQL `BEFORE INSERT/UPDATE` trigger locks the referenced order item and prevents aggregate consignment quantities from exceeding the original order-line quantity. The database trigger is the concurrency-safe source of truth.

## Event history and privacy

`ReturnEvent` records event code, actor, creation time, metadata and whether the event is customer-visible. The customer list endpoint explicitly queries only `customerVisible = true`; actor/metadata are not returned to the customer. Request creation writes the first `REQUESTED` customer-visible event in the same transaction as the request and audit event. A complete admin status/event writer has not yet been connected, so later events will not be created automatically in this phase.

## Status transition policy

A pure workflow policy is unit tested and defines allowed forward transitions. Approval/rejection requires a reviewed policy snapshot and a reason code; label creation requires a carrier label reference; transit requires a tracking reference; refund status requires a provider-confirmed refund; closure requires an allowlisted disposition code. This helper is **not yet wired to an administrator mutation endpoint**. No user-supplied Boolean can mark an order refunded.

## Return-rate reduction and analytics

- `/returns` explains the process and current service limitations.
- `/fit-guide` teaches body/garment measurement distinctions and fit profiles without inventing universal size charts.
- `/care` provides general care principles while keeping the garment's own label authoritative.
- Product fit fields are only publicly emitted after `fitDataVerifiedAt`; allowed profiles, stretch levels, GSM, tolerances and measurement keys/ranges are bounded.
- Variant garment measurements are only surfaced after product fit data is verified.
- `ReturnRequestedRateBySku` uses confirmed delivered `ShipmentItem` quantities as its denominator. `ReturnReasonBySku` groups item-level reasons. Both views exclude customer-identifying fields and free-text notes; access is revoked from `PUBLIC`.
- Analytics distinguish request-rate from received/inspected/refunded outcomes; they must not be reported as a single interchangeable return KPI.

## What is not active

- No automatic market/legal eligibility decision or universal return window.
- No admin login/MFA challenge or operational status transition endpoint.
- No carrier label purchase, reverse-shipping tracking or inbound parcel receipt integration.
- No warehouse inspection, photo evidence, disposition, quarantine, repair or restock workflow.
- No provider-correlated refund request/reconciliation or refund completion event.
- No outbound email/SMS notifications.

A customer return request is therefore a recorded request awaiting manual operations/legal review. It does not approve a return, issue a label, restore inventory or move money.
