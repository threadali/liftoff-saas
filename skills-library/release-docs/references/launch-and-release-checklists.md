# Launch and release checklists

## Release record (`REL-###`)
`id, version, date, commit, deployed by, environments, migrations run, flags changed, notable risks,
rollback plan, result, follow-ups`. Create at release time; finalise after the watch period.

## Standard release checklist (tick with evidence)
- [ ] CI green on the exact commit; nightly regression recent
- [ ] Changelog and notes ready; docs updated
- [ ] Migrations reviewed, backward compatible, approved (`db-migrations`)
- [ ] Flags set as planned; risky parts dark by default (`feature-flags`)
- [ ] Rollback rehearsed or documented with timing (`ci-cd-deploy`)
- [ ] Monitoring and alerts live; owner watching (`observability`)
- [ ] Support and stakeholders informed
- [ ] Security-sensitive changes reviewed (`security-audit` when relevant)
- [ ] Production approval recorded; tag created by human or CI

## First production launch (go / no-go)
| Area | Question | Evidence |
|---|---|---|
| Product | Is the MVP cut finished and the rest hidden? | feature statuses |
| Tenancy | Cross-tenant negative tests pass? | CI run |
| Security | Critical findings closed? | audit findings table |
| Billing | Test-mode payment, failed payment, cancel, webhook replay verified? | test records |
| Data | Backup taken and restore tested? | drill log |
| Privacy | Policy, subprocessor list, export and delete working? | `compliance-privacy` checks |
| Ops | Alerts, runbooks, status page, on-call named? | links |
| Support | Contact path, help docs, canned replies? | links |
| Performance | Budgets met on realistic data? | benchmark report |
| Legal | Terms, privacy notice, DPA reviewed by a lawyer? | owner confirmation |
Result: GO, GO WITH CONDITIONS (list, owner, date), or NO-GO (what must change).

## Staged rollout options
| Option | Use when |
|---|---|
| Internal staff first | always, for a day |
| Beta tenants (flag) | new risky features |
| Percentage rollout | high traffic, good metrics |
| Region or plan cohorts | contractual constraints |
| Big bang | tiny change, easy rollback |
Recommendation: staff, then beta tenants, then everyone, with a stop condition written beforehand.

## Post-release review (48 hours)
Errors and latency versus baseline, support tickets, usage of new feature, rollback needed?, notes
accuracy. Update the release record and the status report. Create follow-up tasks with ids.

## Rollback communication
If rolled back: say so on the status page when customers saw the issue, explain impact, give next
steps; record in the release record; add a regression test before retrying.

## Example A: checklist in repo (illustrative)
`releases/launch-checklist.md` copied per launch into `releases/REL-004.md` and ticked in the PR.
## Example B: release automation
CI posts the checklist into the release PR and blocks the tag until required items are ticked by a human.
## Example C: tiny team
A single-page checklist, one person signs, owner confirms by message; still record evidence links.

## Pitfalls
- Ticking boxes without evidence.
- Releasing on Friday evening without anyone watching.
- Forgetting support and stakeholder notice.
- Treating "no errors reported" as success when monitoring is missing.
- Announcing a date publicly before the go decision.

## Test checklist
- [ ] A dry run of the checklist on staging finds no unreachable links or missing owners.
- [ ] Release record exists for the last three releases.
- [ ] Rollback timing is recorded and below the stated target.
- [ ] After release, smoke test as tenant A and tenant B shows only their own data.
- [ ] Post-release review was done and actions have owners.
- [ ] Launch go/no-go lists any conditions with dates.
