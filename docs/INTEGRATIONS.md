# ATLASEN — Live integration map

Updated: 2026-12-16

## Active in the website
- **Klaviyo:** a dedicated Collection 001 pre-launch list uses double opt-in. Public site ID and list ID are configured in Vercel. The form sends only after a separate, unchecked signup-consent box is ticked. No private API key is exposed in the browser.
- **PostHog:** EU project host and public project token are configured in Vercel. Browser capture starts opted out and activates only after analytics consent. Product detail and newsletter actions have named events.
- **HubSpot:** the connected ATLASEN portal ID is configured. Its EU tracking script is only injected after marketing-cookie consent. A private app token and CRM write access are not embedded in the storefront.

## Connected account / data sources
- **Neon:** the existing production project and atlasen database were inspected read-only. Collection 001 product design records were read and copied into the website catalogue. The public website does not yet connect to Neon at request time; a least-privilege read-only role and server-side query layer are still required before live catalogue sync.
- **HubSpot CRM:** the ATLASEN portal was verified. No contacts or deals are created by the storefront at this stage.

## Creative pipeline
- **Magnific:** campaign hero, hoodie craft detail, women's tailoring, tee, and trouser concept visuals are generated and saved in public/images.
- **Canva:** a generated campaign visual is saved in the existing Collection 001 folder. Canva's new AI design job reached the account's AI-credit limit, so no new Canva AI design is claimed as completed.
- **Higgsfield:** an editable creative-direction board is created for Collection 001. Image/video generation on that canvas is not run because that workflow requires a separate price confirmation.
- **HeyGen:** a five-second editorial video job was launched using the available free Video quota; final delivery status must be confirmed in the HeyGen player before it is embedded.
- **ElevenLabs:** a one-take Turkish brand voiceover was estimated at USD 2.37. No paid voice generation was started.
- **Creative Claw:** the Nano Banana 3 image quote exceeded the available credits. No paid generation was run.
- **Everygen:** image generation requires an active Starter subscription; no subscription was purchased and no generation was run.
- **Daybreak:** the current workspace is not eligible for the connected security scanner. No Daybreak scan has been run.

## Environment variables
Configured in Vercel for production, preview and development:
- NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN
- NEXT_PUBLIC_POSTHOG_HOST
- NEXT_PUBLIC_KLAVIYO_PUBLIC_KEY
- NEXT_PUBLIC_KLAVIYO_PRELAUNCH_LIST_ID
- NEXT_PUBLIC_HUBSPOT_PORTAL_ID

Never place a private API key, database owner password, payment secret, or shipping API secret in a NEXT_PUBLIC variable.

## Still required before real commerce
1. A least-privilege read-only Neon connection for the public catalogue and an authenticated admin data path.
2. Physical fit samples, approved measurements, final material compositions, care labels and actual production photography.
3. Product variants, verified prices, live inventory, payment provider, tax/shipping settings, returns policy and customer-service contacts.
4. A protected admin panel with RBAC/MFA, audit logging, backup and restore tests.
5. Legal review of privacy, cookie, distance-sale, pre-information, returns and KVKK/GDPR text.
