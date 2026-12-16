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
- `legacy-mirror/Atlasen1/` — 35 directly copied setup, README, API, storefront, Prisma schema, security, test, and commerce architecture files.
- `legacy-mirror/Deneme-site/` — all 42 source files copied, including storefront, APIs, catalog logic, database migrations, assets, CI configuration, and documentation.

## Source repository inventory (pinned source commits)

| Source repository | Pinned commit | Inventory |
|---|---|---:|
| Atlasen1 | `6961e68de9ffad919dc65d4fc61f515fe95b9d6d7881f5eb3d7753ec952ab139` | 417 tree entries; 325 files; full ZIP snapshot copied and verified byte-for-byte; 35 files also copied individually |
| Atlasen | `02041f5557769f50f644c1c822738283c7fc17ffc98f8db15be231aafb471440` | 2 files; ZIP snapshot copied and README copied |
| Deneme-site | `1584e3a9d3cd8c47d6628f3083aff98a2bac68c1a6a843d1dd134ebd92077ec3` | 62 tree entries; all 42 files copied individually |
| Heyareak | `e5b8e4454a1a23a6bd25d6439c66124d9e88cb43becdc700ef53509c25631ebc` | 1 archive |
| Deneme | `5e3c02e5b239319b591bf162147afb1567bdb25b82e809cb6f2f80eb64fd00e7` | 1 archive |

## Important limitation

This is a staged preservation, not a complete Git-history mirror. The full Atlasen1 and Atlasen ZIP snapshots are copied directly; the Atlasen1 ZIP was compared against the source and matched byte-for-byte. The Heyareak and Deneme ZIP files were also compared and are byte-identical to the Atlasen1 archive, so one preserved copy retains their identical contents. All 42 Deneme-site files and 35 selected Atlasen1 files are copied individually. Git history and any files outside those snapshots still need final audit. The `legacy/` Git submodule references point to original repositories and are not substitutes for copied files.

Actual secret files and private keys must not be copied. Safe example templates such as `.env.example` are retained.

## Additional Atlasen1 deployment branch snapshots

The two distinct Atlasen1 source revisions used by existing Vercel deployments were also compared against the pinned main snapshot. Their differing files were copied into separate folders and verified by Git blob SHA:

- `legacy-branches/Atlasen1-75c7180/` — 12 changed files from commit `75c7180f1f8db5dce8669b1c90d7c1ab5e02442d536d2b5475ebf0919b83f7e7` (the `atlasen1` Vercel deployment revision).
- `legacy-branches/Atlasen1-fe091e2/` — 30 changed/new files from commit `fe091e276bdb1c2314d5b18960afb0a78ef1acbf6d240645bd28e1815dfc095a` (the `atlasen1-atlasen-phase-05` Vercel deployment revision).

All 42 branch-difference files matched their source blob SHAs after copying.


## Existing Vercel project mapping

- `atlasen1` → GitHub `Atlasen1`; its latest inspected deployment used commit `75c7180f1f8db5dce8669b1c90d7c1ab5e02442d536d2b5475ebf0919b83f7e7`.
- `atlasen1-atlasen-phase-05` → GitHub `Atlasen1`; its latest inspected deployment used commit `fe091e276bdb1c2314d5b18960afb0a78ef1acbf6d240645bd28e1815dfc095a`.
- `atlasen-studio` → GitHub `Deneme-site`; the deployed commit matches the pinned `Deneme-site` snapshot.
- `heyareak` → GitHub `Heyareak`; its ZIP archive is byte-identical to the preserved Phase 05 ZIP.

The old Vercel projects have not been deleted. Their environment-variable configurations were inspected by variable name only. Database URLs, session secrets, and blob-storage tokens were not copied into the new project because they need to be deliberately mapped to the final application architecture; the original values remain in the old projects for now.

## Deletion decision

Do not delete any source GitHub repository or old Vercel project until the remaining files and assets have been independently copied, integrity-checked, and the destination has been tested.
