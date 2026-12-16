# ATLASEN Commerce Database

The migration in this directory is a prepared PostgreSQL schema, not an instruction to run against production automatically.

## Migration

- `migrations/0001_commerce_core.sql` creates the first commerce foundation.
- It is designed for PostgreSQL on Neon and uses UUID identifiers, integer minor-unit money, explicit order/payment/shipment states, immutable order-line snapshots, stock movements, idempotency keys, consent records and a redacted audit trail.
- Product GSM values in the migration are targets, not validated claims. The storefront should not publish them as factual product data until physical samples are tested.
- Designer submissions have a separate screening and human review lifecycle. AI screening is advisory; it does not grant IP rights or approve production.

## Required deployment sequence

1. Create and verify a dedicated staging branch/database in Neon.
2. Review the migration against the current schema and obtain a backup/snapshot.
3. Test the full migration on staging, including rollback/restore rehearsal.
4. Add a migration runner with an explicit migration ledger and verify idempotency.
5. Apply to production only after the target branch/project, access policy and backup are confirmed.
6. Configure a restricted application database role. Do not use an owner or admin role in the website runtime.
7. Confirm connection pooling, SSL, secrets handling and database access from the Vercel server runtime.

No migration has been executed against Neon by this commit.

## Transaction rules

- Reserve stock and create an order in one database transaction.
- Lock the relevant inventory rows while allocating stock; do not rely on a client-side stock count.
- Use a unique idempotency key for payment creation, refunds, inventory movements and provider webhooks.
- Treat provider webhooks as untrusted until their signatures are verified.
- Keep the provider payload redacted and persist only what is required for reconciliation.
- Reconcile payment, order and shipment state transitions using server-side state machines.
- Do not hard-delete paid orders or financial ledger history.
- Record consent as timestamped events and support unsubscribe/withdrawal.
- Keep PII access behind authenticated server-side application routes; never expose raw database records in client components.

## Currency and taxes

Amounts are stored in integer minor units. The runtime money helpers use ISO currency precision and BigInt arithmetic for percentage and subtotal calculations. Tax is intentionally supplied by a jurisdiction-specific tax service/rule set rather than guessed by a generic helper.
