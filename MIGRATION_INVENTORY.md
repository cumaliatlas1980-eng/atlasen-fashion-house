# ATLASEN Migration Inventory

Destination repository: `cumaliatlas1980-eng/atlasen-fashion-house`
Destination branch: `main`

## Current verified state

- The destination repository contains the new Next.js starter application and project documentation.
- The Vercel project `atlasen-fashion-house` is linked to this repository and its first deployment reached `READY`.
- Original source repositories remain unchanged. No old repository or Vercel project has been deleted.

## Preserved directly in this repository

- `legacy-archives/atlasen-phase-05.zip` — original Phase 05 archive copied from `Atlasen1`.
- `legacy-archives/atlasen-github-upload.zip` — original upload archive copied from `Atlasen`.
- `legacy-mirror/Atlasen1/` — selected setup, environment template, README, security baseline, Prisma schema, and commerce architecture files.
- `legacy-mirror/Deneme-site/` — selected storefront page and styling, master brief, catalog logic, SQL migrations, and Collection 001 seed data.

## Source repository inventory (pinned source commits)

| Source repository | Pinned commit | Inventory |
|---|---|---:|
| Atlasen1 | `6961e68de9ffad919dc65d4fc61f515fe95b9d6d7881f5eb3d7753ec952ab139` | 417 tree entries; 325 files |
| Atlasen | `02041f5557769f50f644c1c822738283c7fc17ffc98f8db15be231aafb471440` | 2 files |
| Deneme-site | `1584e3a9d3cd8c47d6628f3083aff98a2bac68c1a6a843d1dd134ebd92077ec3` | 62 tree entries; 42 files |
| Heyareak | `e5b8e4454a1a23a6bd25d6439c66124d9e88cb43becdc700ef53509c25631ebc` | 1 archive |
| Deneme | `5e3c02e5b239319b591bf162147afb1567bdb25b82e809cb6f2f80eb64fd00e7` | 1 archive |

## Important limitation

This is a staged preservation, not a complete independent mirror yet. The two ZIP archives and selected high-value files are copied directly. The remaining source files are not all copied into the destination at this point. The `legacy/` Git submodule references also point to the original repositories and are not substitutes for copied files.

Actual secret files and private keys must not be copied. Safe example templates such as `.env.example` are retained.

## Deletion decision

Do not delete any source GitHub repository or old Vercel project until the remaining files and assets have been independently copied, integrity-checked, and the destination has been tested.
