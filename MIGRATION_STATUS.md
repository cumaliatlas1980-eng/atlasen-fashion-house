# ATLASEN migration status

Updated: 2026-12-16

## Destination
- Repository: https://github.com/cumaliatlas1980-eng/atlasen-fashion-house
- Main branch: main
- Vercel project: atlasen-fashion-house
- Vercel project ID: prj_FX0R0deglArhGvoDr16qfFUul7or
- Git integration: Vercel deployment context reports this project linked to this GitHub repository.
- First deployment: not yet confirmed; Vercel project currently has no latest deployment recorded.

## Legacy repositories preserved
The following repositories are attached as Git submodules under legacy/. Their complete Git histories and tracked files remain available through the submodule references. Do not delete these source repositories until a standalone copy has been made and verified.

| Source | Branch | Pinned commit |
|---|---|---|
| Atlasen1 | main | 6961e68de9ffad919dc65d4fc61f515fe95b9d6d7881f5eb3d7753ec952ab139 |
| Atlasen | main | 02041f5557769f50f644c1c822738283c7fc17ffc98f8db15be231aafb471440 |
| Deneme-site | main | 1584e3a9d3cd8c47d6628f3083aff98a2bac68c1a6a843d1dd134ebd92077ec3 |
| Heyareak | main | e5b8e4454a1a23a6bd25d6439c66124d9e88cb43becdc700ef53509c25631ebc |
| Deneme | main | 5e3c02e5b239319b591bf162147afb1567bdb25b82e809cb6f2f80eb64fd00e7 |

## Additional source snapshot
A text-file snapshot of the Deneme-site repository has been copied to legacy-import/Deneme-site/ for direct inspection. Environment files were intentionally excluded; binary files and archives remain available in the source submodule. No secrets or credentials should be committed.

## New application foundation
- Next.js + React + TypeScript base created at repository root.
- Responsive ATLASEN fashion-house landing page, editorial sections, collection categories, typography, and styling created.
- This is an initial visual foundation, not a finished commerce platform.

## Next migration tasks
1. Clone with submodules and create a verified standalone snapshot of all source assets and files.
2. Audit duplicate implementations and choose canonical modules before merging code into the root application.
3. Inspect environment templates without copying secrets; re-create required variables in secure Vercel settings only when credentials are provided.
4. Run install, typecheck, lint, tests, and production build; fix failures.
5. Deploy and verify storefront, routes, assets, consent controls, and mobile behavior.
6. Only after backup and production verification, consider removing legacy projects.
