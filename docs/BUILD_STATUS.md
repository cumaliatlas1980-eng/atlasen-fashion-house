# ATLASEN build status

## Current implementation
- Next.js 15 / React 19 / TypeScript application.
- Responsive fashion storefront landing page.
- Collection 001 product catalogue with category filters and search.
- Product quick-view modal, size selection, favourites and client-side cart drawer.
- Cart quantity controls and free-shipping threshold indicator.
- Editorial brand story, service highlights and newsletter UI.

## Not yet connected
- Payment provider and real checkout.
- Inventory database and order management.
- Shipping label / tracking provider.
- Customer authentication and account area.
- Transactional email and consent-managed marketing automation.
- Production product photography (current catalogue imagery uses remote editorial image URLs).
- Verified legal policy content and business-specific company details.

## Deployment
- GitHub repository: https://github.com/cumaliatlas1980-eng/atlasen-fashion-house
- Vercel project: atlasen-fashion-house
- Production deployment is triggered by pushes to main. Verify the current commit's deployment status in Vercel before treating it as live.

## Quality gates
- GitHub Actions runs TypeScript checking and a production build on pushes and pull requests.
- No secrets or payment credentials belong in source control.
