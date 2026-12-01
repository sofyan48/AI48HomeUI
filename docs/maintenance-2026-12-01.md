# Upstream maintenance — 2026-12-01

## Scope

Reviewed upstream range `7351a9d2..737c0806` and adapted the exclusion-inheritance portion of `6aac9cd553eeb13ade3f4923193cf39f70d99dcd` to the existing Vue/Nuxt grouped-provider editor. This is **partial semantic coverage**, not a merge or complete upstream-tip coverage.

Native key exclusions now use the upstream nullish-inheritance rule: null/absent inherits the group; an explicit empty list overrides it. Regrouping edited rows must not promote one key's exclusions onto the shared group or materialize inherited exclusions on sibling keys. Original null/absent/empty representations are preserved on unchanged keys.

No React components, new status toggles, credential-status writes, or whole-source replacements were introduced. Existing shadcn architecture, branding, management URL/security boundaries, key identities, unexposed fields, billing imports, session separation and API routes remain intact. This change does not promise to fix unrelated provider editor concurrency behavior.

## Remaining upstream work

- `6aac9cd`: dedicated latest-snapshot status action and dashboard effective-status counting are not included; the fork currently exposes view/edit/duplicate/delete, not the upstream native status toggle.
- `6f780bc`: upstream React bootstrap placement differs from Nuxt layout-owned refresh. The fork already invokes capability refresh on default-layout mount; no blanket React-to-Vue transplant was attempted. Browser deep-link/session acceptance remains unverified.
- `480ad92`: ACP plugin model pricing needs a separate adaptation through the fork's model catalog, provider editor and billing state. AI48Proxy intentionally rejects plugin-enabled snapshots; exposing ACP as a supported worker feature would misrepresent compatibility. This remains pending, not declared equivalent or implemented.
- Earlier upstream React changes remain only partially adapted; differing histories and cherry output alone are not treated as missing-feature proof.

## Database and verification

No schema change: AI48Home remains version **31 → 31**, upstream **21**. No migration added, renumbered or executed against production.

Exact `origin/main` baseline: `bca25f5c6df773e390e13a81c41204a2f1d0d684`. Separate baseline and maintenance worktrees use identical Bun 1.4.5 dependencies and Nuxt preparation. Routine verification uses `bun run test`; no production build or deployment. Browser visual/focus/live-provider acceptance is not covered by these tests.
