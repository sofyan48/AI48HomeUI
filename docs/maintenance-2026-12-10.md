# Maintenance 2026-12-10

- Exact baseline e0df8acc32542435f5b8d103a68489ba26c18021; prior PR #12 verified merged. Upstream unchanged at 13481d21c5a1d783cdbd673ce1e9fe139a96561b.
- Reviewed HMC 480ad92 (published ACP pricing and billing deep links) through 13481d2. Partial adaptation: permit direct `/admin/billing?section=prices` entry using the fork's existing section contract. Preserve charges/balances links, overview default and organization scopes; reject array/object query values. No automatic price writes or provider/model identity guesses.
- Preserve Vue/Nuxt, source-owned shadcn controls, AI48 branding, separate admin/user security boundaries, billing validation and capability fallbacks. No textual merge conflicts; no React imports or wholesale upstream replacement.
- `bun install --frozen-lockfile`, `bun run test`: baseline 1638 pass/0 fail; integration 1640 pass/0 fail, 73 files. Includes executable route normalization and workspace wiring regression. No production build or browser acceptance claimed.
- Schema is Home-owned: fork 31 vs upstream Home 21; unchanged 31 -> 31. No migrations or database writes.
- Remaining upstream backlog is NOT marked covered. Published ACP model pricing needs a dedicated Vue catalog/provider workflow with provenance and verified Home contracts; the direct-entry fix alone does not implement it. Patch equivalence cannot identify semantic ports across the React-to-Vue rewrite; latest request-token and key-status fixes are already ported in prior merged PRs. Admin session refresh already belongs to the mounted Vue shell. No deployment.
