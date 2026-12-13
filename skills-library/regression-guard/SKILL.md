---
name: regression-guard
description: Protect existing features during changes - impact analysis, preservation registry, regression test selection, before/after comparison and approved deprecations. Use before refactors, redesigns, dependency upgrades or any change to shared code.
---
# Regression guard

1. Impact: from the diff (or plan), list touched modules → callers → user-visible features →
   tenants/plans affected. Use grep/references, not memory.
2. Check `feature-management/preservation-registry.md` (scaffold module if absent) for protected
   behaviours in that area.
3. Capture current behaviour before changing: existing tests, snapshots of API responses, screenshots
   of key screens, performance baseline if relevant.
4. Run the regression subset for every affected feature; then compare before/after.
5. Any behaviour removal or change → change request (`templates/docs/change-request.md`, `CHG-###`)
   with approval, deprecation notice and migration path. Never silently.
6. Dependency upgrades: read changelogs for breaking changes, upgrade one major at a time, run full suite.
7. Report: features checked, evidence, differences found, approvals needed.
