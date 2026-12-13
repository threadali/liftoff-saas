# Flag lifecycle, registry and cleanup

Read at steps 5 and 7. Flag debt grows quietly; every flag has an owner and an end date.

## Naming
- Lowercase kebab: `kind.area.what`, e.g. `release.billing.new-invoice-page`, `ops.ai.disable-summaries`, `exp.onboarding.checklist-v2`.
- Name states the feature, not the person or sprint. Never reuse a retired name.

## Registry (feature-management/feature-flags.md)
| Name | Kind | Owner | Created | Default | Targeting | Remove by | Spec | Status |
|---|---|---|---|---|---|---|---|---|
Statuses: Planned, In progress, Rolled out, Removed. Reviewed monthly in a five-minute check.
Template: `templates/docs/feature-flags.md`.

## Lifecycle
1. Create: registry row and rollout plan in the same pull request as the code.
2. Roll out per plan; record each stage with date and evidence.
3. At 100 percent and stable for the hold period: open a cleanup task.
4. Cleanup commit: delete the flag check, the old code path, flag-specific tests, the store row, the registry row (mark Removed with date).
5. Keep the kill switches; review them each quarter.

## Detecting stale flags
- List flags where `remove_by` is past, or created over N days ago with percent at 100 or 0.
- Search code for flag keys not present in the registry and registry rows with no code reference.
- Report counts monthly in the status report (`release-docs`).
Example check (any stack): grep keys from the registry against the source tree; fail CI if a key in code is missing from the registry or a flag is past its removal date by more than a grace period.

## Cleanup safety
- Remove the "off" path only after the "on" path ran at 100 percent in production for the hold period.
- Use `regression-guard` for removals of old behaviours that customers may rely on (if the off path was shared with a plan, it is a change request).
- Delete data left behind (columns written only by the old path) via expand/contract migrations, with approval.

## Debt controls
| Control | Effect |
|---|---|
| Maximum active flags per team (e.g. 20) | Forces cleanup |
| Required removal date | Visible deadline |
| CI check for expired flags | Automated reminder |
| Owner leaves team: reassign flags | No orphans |
| Flag-free zones for core billing and auth paths | Less risk |

## Entitlement vs flag (frequent confusion)
| Question | Flag | Entitlement |
|---|---|---|
| Temporary? | yes | no |
| Depends on plan or purchase? | no | yes |
| Who controls? | product/engineering | billing plan and overrides |
| Where enforced? | evaluation helper | entitlement source (`billing-subscriptions`) |
If a flag starts to mean "only Pro customers", convert it to an entitlement.

## Documentation
Each flag has one sentence a non-technical stakeholder understands ("Shows the new invoice page to selected customers") plus the technical detail in the rollout plan.

## Test checklist
- [ ] CI fails when a registry flag is past its removal date plus grace.
- [ ] After cleanup, grep finds no references to the key.
- [ ] Removal commit leaves tests green in a clean checkout.
- [ ] Audit entries for the flag remain (do not delete history).
- [ ] No tenant sees a change in behaviour when the flag is removed after 100 percent.

## Pitfalls
- No owner, so nobody removes it.
- Removing the flag but leaving dead branches in code and tests.
- Reusing a key with different meaning; stale targets suddenly apply.
- Treating the registry as optional; it is the only inventory.
- Quietly turning a release flag into a permanent plan gate.
