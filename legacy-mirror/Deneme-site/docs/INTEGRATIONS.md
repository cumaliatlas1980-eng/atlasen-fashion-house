# ATLASEN — Integration Architecture

This repository is the customer-facing storefront. External creative and business tools are integrated through server-side adapters and webhooks where they provide a real business function; they are not all embedded as browser widgets.

## Integration domains

| Service | ATLASEN responsibility | Integration pattern | Current evidence |
|---|---|---|---|
| GitHub | Source control and reviewable delivery | Git repository | Connected to Vercel |
| Vercel | Hosting, preview deployments, production releases | Git deployment | Production deployment READY |
| Neon | PostgreSQL data layer | Server-only pooled DATABASE_URL | Existing project found; database currently has no application tables |
| Klaviyo | Consent-based email/SMS lifecycle marketing | Server API + event webhooks | Klaviyo account access available; website API wiring not yet configured |
| HubSpot | CRM, wholesale leads, partnerships and support pipeline | Server API + webhooks | Integration planned; connection/configuration not verified |
| PostHog | Product analytics, funnels, feature flags and session diagnostics | Browser SDK + server events | Integration planned; project configuration not verified |
| Canva | Brand collateral, campaign layouts and editable creative | Approved asset export | Creative workspace tool |
| Magnific | High-fidelity image generation and enhancement | Asset pipeline | Creative workspace tool |
| Everygen | Image/video/voice generation and content variants | Asset pipeline | Creative workspace tool |
| Creative Claw | Multi-modal campaign and production workflows | Asset pipeline | Creative workspace tool |
| HeyGen | Avatar-led brand films and localized video | Asset pipeline | Creative workspace tool |
| Higgsfield | Campaign imagery and motion creative | Asset pipeline | Creative workspace tool |
| ElevenLabs | Voiceovers, product narration and voice agents | Media pipeline / optional agent API | Creative workspace tool |
| Daybreak Defense Factory | Security scanning and vulnerability remediation | CI/security review workflow | Scan not yet run against this repository |

## Integration rules

1. No API key, private token, database URL, webhook secret or customer data may be shipped to the browser.
2. Browser-visible keys are allowed only when the provider explicitly documents them as public/publishable keys.
3. Privileged integrations run from server routes or background jobs.
4. Webhooks verify provider signatures, reject replayed events where supported, and are idempotent.
5. Marketing requires recorded consent, unsubscribe handling, suppression-list synchronization and applicable privacy compliance.
6. Analytics must avoid passwords, payment data, sensitive personal data or full free-text customer submissions.
7. Creative tools produce draft assets. Human approval is required before public campaign publication or product claims.
8. Each integration has an independent feature flag and can be disabled without taking down storefront browsing.

## Current limitations

A connected ChatGPT plugin account does not automatically mean the public website can call that provider. Website integration requires provider credentials, server-side implementation, webhook setup where applicable, and end-to-end verification. This document distinguishes available workspace tools from deployed website integrations.

## Delivery order

1. Stabilize storefront and design system.
2. Connect Neon schema, migrations and typed data access.
3. Implement catalogue, variants, inventory, customer identity and order lifecycle.
4. Implement secure payment and shipping adapters.
5. Connect Klaviyo consent/events and transactional messaging.
6. Add PostHog analytics and HubSpot CRM workflows.
7. Build internal creative asset intake/review and connect media generation tools.
8. Run security, automated test, accessibility and performance checks before production promotion.
