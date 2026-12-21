# Upstream management capability adaptation — 2026-12-22

Reviewed upstream `13481d21..72e4e4dd` (feature commit `4d2cb6c`). This PR adapts **only the independent provider thinking-mode editor**, not the complete management capability release.

## Preserved behavior

- Existing Vue/shadcn feature architecture, AI48 branding, management/user session separation, capability fallbacks and `/v8/management` transport remain unchanged.
- Thinking modes are separate from levels, budgets, zero/dynamic settings and unknown future thinking fields. Editing modes does not replace the thinking object; clearing writes an explicit empty list through the existing guided payload.
- Existing group/key merge and credential preservation remain authoritative. No React source or standalone CPA management implementation is imported.
- All five current UI languages include the labels and compatibility warning.

## Backend compatibility and limitations

Home draft PR #5 retains `ThinkingSupport.Modes` and tests config lifecycle propagation. Current fork main predates that backend addition. The editor explicitly warns that older Home servers can ignore this field. UI submission does not prove persistence or worker support. Browser/live-provider validation and silent-drop readback verification are not claimed; this PR stays draft pending backend/readback review. No endpoint, backend policy, billing behavior, schema or migration changes are included. Home database remains version **31 -> 31**; upstream Home is version 22 and is not used as a downgrade baseline.

Remaining upstream features (billing controls and advanced prices, transaction diagnostics, credential refresh/cancellation/model-state/plugin-quota workflows, group binding edits, email unlink and session tracing) need separate contract-by-contract Vue adaptations against actual fork Home routes. They are **not covered** by this PR or by fetching the upstream tip.

## Verification

Exact origin/main baseline `743766b`: `bun install --frozen-lockfile && bun run test` passed, 1640 tests. This branch: same command passed, 1644 tests. Added focused real guided-payload tests for normalized modes, original-object isolation, independent levels/budgets/unknown fields, explicit clearing and disabling the override. SFC/i18n/source architecture checks passed in the regular suite. No production build, deployment or production database access.
