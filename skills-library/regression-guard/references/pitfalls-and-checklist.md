# Regression pitfalls and checklists

## Pitfalls
1. "Just a refactor" that quietly changed a default, sort order or rounding rule.
2. Removing "unused" code that a scheduled job, webhook or old mobile client still calls.
3. Fixing the odd output seen in characterization instead of recording it first.
4. Changing a shared helper and testing only the feature that prompted the change.
5. Snapshot updates accepted in bulk.
6. Upgrading several majors at once, then being unable to tell which broke what.
7. Migrating data and code in the same deploy with no way back.
8. Forgetting plans and roles: a change works for admins and breaks for members.
9. Forgetting tenants with custom settings, imports or old data shapes.
10. Cached data or search indexes built under the old shape.
11. Feature flags left half-rolled; both paths untested.
12. Deprecation announced but no usage tracking, so removal surprises someone.
13. Tests changed in the same commit as the code they protect.
14. Treating "tests pass" as the end; no one used the product.
15. A rollback that was never tried.

## Refactor safety checklist
- [ ] Tests (or characterization tests) exist for the area before the first edit.
- [ ] Change is split: refactor commits touch no tests.
- [ ] Public names, routes, columns, events and file formats unchanged or aliased.
- [ ] Config keys and environment variables unchanged or both read.
- [ ] Performance compared with the baseline.
- [ ] Error messages and status codes unchanged where clients may parse them.
- [ ] Logs and metrics names unchanged where dashboards or alerts use them.

## Redesign and UI checklist
- [ ] Every task from the current user flows doc is walkable in the new design.
- [ ] Empty, loading, error and no-permission states checked at small and large widths.
- [ ] Deep links, bookmarks and emails with links still land correctly.
- [ ] Accessibility: keyboard, focus order, labels not worse than before.

## Cross-tenant and permission regression checks
- [ ] The tenant isolation suite is green on the changed code.
- [ ] The permission matrix test covers any new action or role.
- [ ] Caches, indexes and exports for tenant A do not contain tenant B after the change.
- [ ] Background jobs started before the deploy complete safely after it.

## Upgrade checklist
- [ ] Changelog read; breaking items listed with how each applies.
- [ ] Lock file committed; one major step only.
- [ ] Full suite plus nightly suites run, output pasted.
- [ ] Manual smoke path done in staging.
- [ ] Rollback plan: previous lock file and release are deployable.

## Report template
Change: one sentence. Protected behaviours checked: list. Evidence: commands and results.
Differences: expected (list) and unexpected (list with decision). Approvals needed: CHG ids.
Rollback: how and who. Open risks: list.

## When you find an unplanned difference
Stop merging. Decide with the owner: fix the code to match the old behaviour, or accept the new one
through a change request. Do not adjust the test to hide it.
