# Catalog Search, Filters and Pagination

## Scope

The first public catalog query supports bounded text search, category slug, size, color, material summary, TRY minimum/maximum price, page and deterministic sort. Only the `TR` / `TRY` market is enabled in this deployment baseline.

## Public query contract

- `q`: Unicode NFC search text, max 100 characters.
- `category`: lowercase slug (`a-z`, digits and hyphen), max 180 characters.
- `size`: normalized option value, max 32 characters.
- `color`: normalized option value, max 32 characters.
- `material`: normalized material summary fragment, max 80 characters.
- `minPrice`, `maxPrice`: decimal TRY major units with at most two fractional digits. They are converted to integer minor units before query execution.
- `page`: 1..10,000.
- `pageSize`: 1..48.
- `sort`: `newest`, `name-asc`, `name-desc`.

Scientific notation, signs, leading-zero ambiguity, negative values, more than two decimal places and min greater than max are rejected. No floating-point arithmetic is used to compare price thresholds.

## Variant option data contract

`ProductVariant.optionData` is a JSON object. For the first catalog filters, the keys `size` and `color` are reserved and their values must be scalar strings. The same active variant must satisfy the price, size and color conditions; filters are not combined across different variants of one product. The list response returns only variants satisfying the active catalog filters, so the displayed card price cannot accidentally come from a non-matching variant.

Material filtering uses `Product.materialSummary` as a case-insensitive text fragment. This is a discovery filter, not a substitute for a structured, normalized materials taxonomy. A later product-data governance phase should introduce material IDs, multilingual labels and composition records before the catalog grows materially.

## Explicitly not included

- Available-stock filter. Availability must be computed from `onHand - reserved - quarantined` across fulfilment locations and policies; a positive `onHand` number alone is not enough.
- Dynamic facet counts and filter aggregations.
- Multi-currency and multi-market price filters.
- Search engine integration, typo tolerance, synonyms and ranking analytics.
- Category tree navigation and collection-specific filters.

These capabilities must not be implied by the current user interface or API.

## Operational controls

- API DTO validation and domain policy validation both apply.
- Pagination and text lengths are bounded.
- Results are ordered deterministically with an ID tie-breaker.
- Count and page data are read in one Repeatable Read transaction.
- The storefront preserves active filters in pagination URLs.
- The API is no-store on the storefront server integration; no private object-storage keys are exposed through product media.

## Verification status

Policy unit tests cover normalization, invalid facet values, exact minor-unit price conversion, invalid ranges, pagination and sort. A real PostgreSQL query-plan, Prisma-generated-type, concurrency and response-time check still requires the production Node/pnpm dependencies and a disposable PostgreSQL environment.
