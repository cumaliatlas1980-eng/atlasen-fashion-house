# Customer shipment tracking read model

## Scope

The authenticated customer order detail endpoint now returns a package-level tracking projection. It is read-only and is scoped by both the authenticated `customerId` and the requested order identifier.

Each package includes:

- carrier display name after bounded normalization;
- tracking number after control-character removal and length/character validation;
- package status and creation date;
- order-line identifiers, product names and shipped quantities;
- a bounded timeline of up to 50 shipment events.

## Provider event privacy

Carrier event descriptions are provider-controlled free text and are not returned to the customer. Known event codes map to a finite Turkish label dictionary. Unknown or malformed codes receive a generic message. An implausible future `occurredAt` value falls back to the server-side ingestion timestamp.

## External tracking links

`trackingUrl` is returned only when all conditions hold:

1. `CARRIER_TRACKING_ALLOWED_HOSTS` contains at least one valid hostname;
2. the persisted URL uses HTTPS;
3. the URL has no username, password, fragment or non-standard port;
4. the host exactly matches an allowed hostname or is a true subdomain of it.

The allowlist does not support wildcards. The empty default deliberately hides external links. Add only the exact carrier tracking hosts confirmed in the carrier agreement and sandbox tests. Do not add generic URL shorteners or customer-supplied domains.

## Caching and browser behavior

Customer and administrator session guards set `Cache-Control: private, no-store, max-age=0`, `Pragma: no-cache` and `Expires: 0`. They append `Cookie` to the existing `Vary` dimensions instead of overwriting existing CORS/cache dimensions.

The storefront fetches order detail with `credentials: include` and `cache: no-store`, validates the response shape before rendering, and does not persist tracking data in browser storage.

## Explicit limits

This read model does not create tracking numbers, call carriers, fabricate delivery updates, or prove a carrier webhook is authentic. A carrier adapter and signed webhook validation remain separate operational work. Tracking links remain hidden until an operator configures the domain allowlist.
