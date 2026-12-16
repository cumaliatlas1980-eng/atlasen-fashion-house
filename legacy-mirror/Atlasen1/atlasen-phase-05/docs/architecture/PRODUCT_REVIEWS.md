# Product reviews — verified-purchase MVP

## Implemented

- Customers can create a review only by submitting an `orderItemId` from their own order line with a `ShipmentItem` attached to a shipment marked `DELIVERED`. Partial deliveries are supported per line; the entire order need not be delivered.
- Server-side verification requires the order to belong to the customer, the order status to be `DELIVERED`, at least one shipment to be `DELIVERED`, and the order item's variant/product to remain active and published.
- The API derives `productId` from the verified order item; the customer cannot nominate an arbitrary product or customer ID.
- One review per customer/product is enforced in application logic and by a unique database constraint. The order item is also unique per review.
- Rating is an integer from 1 to 5; title is bounded to 120 characters and body to 3,000 characters after NFKC normalization and control-character removal.
- New reviews are created with `PENDING` status and `verifiedPurchase=true`.
- Public product pages query only `APPROVED` and verified reviews. Customer account history includes the customer's own pending/rejected/approved records.
- Customer names and email addresses are not exposed in public review payloads. Review body text is rendered as escaped text, never as HTML.
- Rating summary uses integer weighted totals and a one-decimal display value.

## Not implemented

- Admin moderation inbox, approval/rejection controls, staff RBAC and moderation audit UI.
- Customer edit/delete, replies, helpful votes, image/video reviews, abuse reports or automated fraud scoring.
- Review request email campaigns and post-purchase reminders.
- Fine-grained shipment-item linkage is required for partial deliveries; eligibility is checked against the exact order line, not the overall order status.
- Migration execution against PostgreSQL.

Until moderation is implemented and exercised, new reviews remain pending and do not appear publicly. The SQL file under `packages/database/prisma/sql/PRODUCT_REVIEWS_MIGRATION.sql` is a migration fragment for the eventual baseline chain; it has not been applied.
