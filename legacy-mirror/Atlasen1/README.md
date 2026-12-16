# ATLASEN Platform — engineering workspace

ATLASEN is an original, single-brand premium commerce platform under staged development. The source contains multiple working slices, but it is not yet a production-ready live store.

## Runtime and toolchain

- Node.js 24 LTS (minimum 24.15.0 for the Nest 12 toolchain).
- pnpm 10.24.x workspaces and Turborepo.
- Next.js 16 storefront/admin, NestJS 12 API, PostgreSQL 18, Prisma 7, Redis 8.
- TypeScript strict mode.

## One-file local configuration

1. Copy `SETUP-KIT/private-config/.env.example` to `SETUP-KIT/private-config/.env`.
2. Fill only the providers you actually use. Leave all provider switches as `disabled` until the related adapter and tests pass.
3. Run `pnpm env:check`. It validates names and required fields without printing secret values.
4. Install dependencies with `pnpm install`, then start local infrastructure and applications as described below.

The local private file is Git-ignored. Production and preview secrets must be configured separately in Vercel Project Settings > Environment Variables; they are not copied from the local file. Never commit API keys or passwords.

## Local setup

1. Install Node.js using `.nvmrc` and enable compatible pnpm 10.
2. Create the private config as above.
3. Install dependencies: `pnpm install`.
4. Start local services: `docker compose up -d postgres redis`.
5. Generate Prisma client: `pnpm db:generate`.
6. Validate the schema: `pnpm db:validate`.
7. Create a development migration only after reviewing the schema: `pnpm db:migrate`.
8. Start apps: `pnpm dev`.

Applications: storefront :3000, admin :3001, API :4000. Local development requires Docker and valid environment variables. Never reuse local credentials in staging or production.

## Workspace map

- `apps/storefront`: customer storefront, product catalogue/detail, cart, preliminary checkout quote, account UX, wishlist, returns, fit/care/shipping/help/privacy pages.
- `apps/admin`: operations console shell. Privileged mutations remain disabled; admin MFA enrollment/login and wider operations workflows still need implementation.
- `apps/api`: NestJS API for catalogue, sessions, guest cart, customer data, wishlist, preliminary checkout quote, consent, returns, support, reviews, inventory primitives and health.
- `apps/worker`: transactional-outbox worker foundation; business-topic handlers are not enabled.
- `packages/database`: Prisma/PostgreSQL schema and database client.
- `packages/domain`: pure business rules for money, pricing, inventory allocation, order lifecycle, shipping and tax.
- `packages/design-system`: ATLASEN design tokens and base styles.
- `SETUP-KIT`: private config guide, local bootstrap, database checks, integrations and production-readiness procedures.

## Verification

- `pnpm env:check` — checks the local configuration syntax and required fields without revealing values.
- `pnpm verify:syntax` — source syntax verification.
- `pnpm test:domain` — shared domain tests.
- `pnpm test:worker` — worker policy tests.
- `pnpm db:validate` — Prisma schema check when dependencies are installed.
- `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build` — workspace quality gates.

## Payment and shipping safety

Payment and shipping providers remain disabled until a merchant/carrier contract, secure credentials, sandbox tests, signed webhook verification, idempotency, refunds/voids, reconciliation and legally reviewed customer terms are complete. Checkout currently creates a quote only; it does not create an order or capture money.

## Operational truth

Source-code presence is not runtime verification. A configured variable is not proof that a provider is authenticated. AI-generated imagery is concept art until a physical sample has been approved. Keep real prices, stock, reviews, shipping promises and product claims out of the live catalogue until verified.
