# ATLASEN — Live integration map

Updated: 2026-12-16

## Active in the website
- **Klaviyo:** Collection 001 pre-launch double opt in; public site/list identifiers only, no private API key in the browser.
- **PostHog:** EU project host; browser capture begins opted out and activates only after analytics consent.
- **HubSpot:** connected ATLASEN portal ID; tracking script is injected only after marketing consent.
- **Neon PostgreSQL:** public catalog reads use the dedicated atlasen_catalog_ro role. The credential is stored as a sensitive Vercel DATABASE_URL variable for production and preview only. The browser never receives the URL.

## Live data contract
- GET /api/catalog supports category=women|unisex and bounded q search.
- The endpoint reads public.products concepts and published records plus product-media alt text.
- It returns no-store responses and keeps the sale state closed.
- The storefront retains a local catalogue fallback during database/network outages.
- Current live records: four Collection 001 design concepts. Product media, design copy and technical targets are read from PostgreSQL; approved price/variant/stock data do not yet exist.

## Database scope
- The public app uses a read-only role; it cannot alter products, prices, inventory, customers, orders, payments, designer submissions or admin settings.
- No owner credentials or writable database URL are present in the storefront bundle.
- Admin and transactional commerce will use separate, authenticated server-side capabilities and least-privilege roles.

## Environment variables
Configured in Vercel:
- NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN
- NEXT_PUBLIC_POSTHOG_HOST
- NEXT_PUBLIC_KLAVIYO_PUBLIC_KEY
- NEXT_PUBLIC_KLAVIYO_PRELAUNCH_LIST_ID
- NEXT_PUBLIC_HUBSPOT_PORTAL_ID
- DATABASE_URL (sensitive, production/preview only; Neon read-only role)

Never place database credentials, private app keys, payment secrets or shipping API secrets in a NEXT_PUBLIC_ variable.

## Still required before real commerce
1. Customer authentication, verified email and account/session management.
2. Protected admin RBAC/MFA and audit-log writer path.
3. Product variants, approved size charts, final compositions, verified sale prices and inventory.
4. Transactional order creation, stock reservation, idempotent payments and signed webhooks.
5. Shipping labels/tracking, tax, returns/refunds and customer-support policies.
6. Legal review of privacy, cookies, KVKK/GDPR, distance-sale and pre-information content.
