# ATLASEN wishlist — implementation notes

Status: source implementation exists; database and browser runtime remain unverified.

## API contract

- `GET /api/v1/wishlist`
- `PUT /api/v1/wishlist/items/:variantId`
- `DELETE /api/v1/wishlist/items/:variantId`

Every route requires an authenticated customer session. Mutations also require an allowed `Origin` header. The customer ID is taken exclusively from the verified server session; clients cannot select another customer's wishlist.

## Rules

- One default wishlist is allowed per customer. A partial unique index enforces this at PostgreSQL level after its migration has been applied.
- At most 100 items are allowed in the default list.
- Only active variants belonging to published active products can be added.
- Adding an existing variant is idempotent and does not create duplicates.
- Wishlist entries do not reserve inventory.
- Price is informative, market-specific and nullable. Missing price never becomes a zero-price product.
- The list exposes only a bounded maximum of 100 items.
- Product identity and only allowlisted, bounded text/numeric variant options are returned; nested option objects, arrays, private storage keys and internal customer identifiers are not.

## Data constraints and deployment

`WishlistItem` already has a unique constraint on `(wishlistId, variantId)`. The post-schema invariant script `scripts/database/POSTGRESQL_WISHLIST_INVARIANTS.sql` adds a partial unique index that prevents multiple default lists for the same customer. Apply it only after the baseline PostgreSQL schema has created the `Wishlist` table.

The script intentionally aborts if duplicate default wishlists already exist. It does not silently merge or delete customer data. Review and reconcile any pre-existing duplicates before applying it. This invariant script has **not** been applied in a live PostgreSQL instance in this workspace.

## Security considerations

- Customer ownership is derived from `CustomerSessionGuard`.
- Mutations are guarded by `SameOriginMutationGuard`.
- Variant IDs are parsed as UUIDs.
- Database writes use serializable transactions with bounded retry for unique/serialization conflicts.
- The application enforces the 100-item limit inside the transaction.
- The database uniqueness constraint remains the final duplicate-prevention boundary.

## Remaining work

- Run Prisma validation and generate the client with the pinned package toolchain.
- Apply the migration in a disposable PostgreSQL database and test concurrent writes.
- Add service-level integration tests for concurrent first-list creation, add/remove ownership, and the 100-item ceiling.
- Add customer wishlist retention/export/deletion to the privacy workflow.
