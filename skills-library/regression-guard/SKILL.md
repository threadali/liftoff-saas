---
name: regression-guard
description: Protect existing features during changes - impact analysis, preservation registry, characterization tests, before/after comparison, dependency upgrades, deprecations and API compatibility. Use before refactors, redesigns, dependency or framework upgrades, data migrations or any change to shared code.
---
# Regression guard

Goal: change things without silently breaking what customers already rely on.

## Ask first (plain words, recommended default)
1. "What must keep working exactly as it does today?" Default: everything customers can see or call, unless named in the plan.
2. "Is it acceptable to change behaviour customers notice?" Default: no; any such change becomes a change request.
3. "Do customers use the API, webhooks or exports directly?" Default: assume yes, treat their shapes as a public contract.
4. "How long may we support the old behaviour after a replacement ships?" Default: 90 days with a dated notice.
5. "Can we test against a copy of realistic data?" Default: use synthetic data shaped like production; never real data.

## Procedure
1. **Define the change** in one sentence and list what it is meant to alter. Everything else is protected.
2. **Impact analysis** from the diff or plan: touched modules, callers (grep references, not memory),
   user-visible features, public APIs, database objects, background jobs, integrations, plans and
   tenants affected. Use the impact template in `references/impact-and-preservation.md`.
3. **Preservation registry**: read `feature-management/preservation-registry.md` (scaffold
   `feature-management` if absent). Anything listed for the area needs explicit approval to change.
4. **Characterize before touching.** Where tests are thin, add tests that record current behaviour
   (API responses, calculations, permission outcomes, screenshots of key screens, a performance baseline).
   Commit them first, green, in a separate commit.
5. **Change in small steps.** Refactor with no behaviour change separately from behaviour change.
   Use flags (see `feature-flags`) for risky paths and expand/contract for data.
6. **Run the regression subset** for each affected feature, then the full suite. Compare before and
   after; every difference is either expected (listed in the plan) or a bug.
7. **Compatibility check** for APIs, events, webhooks and exports: see `references/compatibility-and-upgrades.md`.
8. **Behaviour removed or changed on purpose** becomes a change request (`templates/docs/change-request.md`,
   `CHG-###`) with approval, user notice, migration path and a removal date. Never silent.
9. **Dependency and framework upgrades**: one major at a time, read the changelog and migration guide
   (look it up live, dated), upgrade in its own branch, run all suites plus a manual smoke path.
10. **Report**: features checked, evidence, differences found (expected or not), approvals needed, rollback.

## Done when
- The impact list exists and every item has a check or a stated reason it needs none.
- Characterization tests existed before the change and still pass, or each failure is an approved difference.
- No protected behaviour changed without a `CHG-###` approved record.
- Public contracts (API, webhooks, exports) verified by a contract or snapshot test.
- A rollback path is stated and was reviewed (and for data changes, rehearsed).
- Cross-tenant and permission suites are still green.

## Load more
- `references/impact-and-preservation.md` - impact template, registry format, characterization tests, before/after capture. Read at steps 2 to 4.
- `references/compatibility-and-upgrades.md` - API and schema compatibility, deprecation timelines, upgrade playbook, side-by-side options. Read at steps 7 to 9.
- `references/pitfalls-and-checklist.md` - failure list, refactor safety checklist, report template. Read before sign-off.
