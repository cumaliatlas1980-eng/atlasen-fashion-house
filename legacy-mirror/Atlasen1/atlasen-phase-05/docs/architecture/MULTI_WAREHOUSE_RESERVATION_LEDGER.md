# Multi-warehouse reservation ledger

**Status:** transactional primitives implemented; no order-placement endpoint calls them yet.

## Allocation policy

`packages/domain/src/inventory-allocation.ts` provides a pure, deterministic allocator.

1. Only warehouses in the requested destination country are eligible.
2. Availability is `onHand - reserved - quarantined`.
3. Invalid balances (negative values, unsafe integers, duplicate warehouse IDs, or reserved + quarantined above on-hand) fail closed.
4. Allocation order is ascending warehouse priority, then stable warehouse code, then warehouse ID.
5. Requests are all-or-nothing; insufficient aggregate stock returns no partial allocation.

## Transaction boundary

`InventoryService.reserveAcrossWarehousesInTransaction` locks all matching inventory balances with `FOR UPDATE` and increments the reserved amount for each selected warehouse inside the caller's transaction. It writes one `RESERVATION` movement per allocation, with a deterministic unique idempotency key and SHA-256 request fingerprint.

`releaseReservationAcrossWarehousesInTransaction` releases only the remaining open quantity for the exact variant/order reference. `commitReservationAcrossWarehousesInTransaction` consumes the exact requested quantity from both `onHand` and `reserved` after confirmed payment. Both append immutable `RELEASE` or `SALE` movements in the same transaction.

The caller must:

- authenticate and authorize the customer;
- verify order ownership and the order state;
- create/update the order in the same transaction;
- use `Serializable` isolation and retry serialization failures with the same idempotency inputs;
- ensure order/payment state and the inventory ledger commit or roll back together.

These methods intentionally have no public HTTP route and do not initiate payments.

## Idempotency

`Order.checkoutIdempotencyKey` is an optional unique key. `checkoutRequestFingerprint` stores a 64-character SHA-256 fingerprint. The pair is constrained in the additive migration. Reusing a key with a different request must return a conflict, not silently replay or create a new order.

Inventory movements use per-variant/per-warehouse idempotency keys. Batch operations are expected to occur in one caller transaction, so a partial batch must not commit.

## Important limitations

- No current checkout order-creation endpoint invokes these methods.
- Existing PayTR notification processing still owns its current per-order inventory release/commit helpers; refactoring it onto this shared primitive requires compatibility handling for existing ledger idempotency prefixes.
- No PostgreSQL runtime, transaction concurrency test, or generated Prisma Client validation was available in this environment.
- Additive SQL migrations require the canonical baseline migration, which is still a release blocker.
- Warehouse allocation priority is currently the deterministic domain policy; a configurable warehouse priority field/admin management screen is not yet implemented.
