# Pitfalls and checklists

## Common pitfalls
| Pitfall | Why it hurts | Fix |
|---|---|---|
| Rebuilding per environment | staging passes, production runs different bits | build once, promote the artifact |
| Migrations run by app start-up | two instances race, a bad migration blocks boot | separate approved step |
| Deploying on every push to every branch | broken previews hit shared resources | deploy only from main/tag; previews isolated |
| Secrets in build logs or artifacts | permanent leak in history | masking, no `set -x`, scan artifacts |
| "Green" with skipped tests | false confidence | fail the run if zero tests were collected |
| No rollback rehearsal | first rollback happens during an outage | rehearse on staging every quarter |
| Health check only returns 200 | broken database goes unnoticed | readiness checks dependencies |
| One shared deploy key for all envs | staging leak reaches production | one credential per environment |
| Untrusted PR code with secrets | secret theft | no secrets for fork PRs |
| Long-lived feature branches | huge risky merges | small PRs, flags for unfinished work |
| Cache poisoning/stale cache | mystery failures | key by lockfile; clear on doubt |
| Time-based flaky tests blocking deploy | people bypass CI | quarantine with an issue, fix in sprint |
| Backups never restored | backups may be empty | scheduled restore test, logged |
| Deploy scripts edited on the server | drift | scripts live in git only |

## Alternatives to this template's SSH flow
| If you choose | Then |
|---|---|
| Managed platform with git integration | still gate on CI: require checks before the platform builds production; keep production on a protected branch |
| Containers on an orchestrator | image built once, tagged with the commit, deployed by digest; pipeline updates a manifest; keep `scripts/health-check.sh` logic as the probe |
| Serverless | versions plus aliases; infrastructure as code in the same repo; migrations as a job |
| Infrastructure as code (Terraform-like) | plan on PR, apply only from main with approval; state in a locked remote backend; never apply from a laptop |

## Pre-production checklist (tick only with evidence)
- [ ] CI green on the exact commit being released
- [ ] Staging deployed and smoke-tested
- [ ] Migrations reviewed, backward compatible, approved
- [ ] Backup taken and restore tested recently (date: ____)
- [ ] Rollback plan written and rehearsed (time: ____)
- [ ] Flags for risky parts default off
- [ ] Monitoring and alerts live; someone watching for the first 30 minutes
- [ ] Support and stakeholders told (`release-docs`)
- [ ] Secrets present in production store, none in repo

## Pipeline test checklist (cross-tenant included)
- [ ] CI runs the cross-tenant negative tests and fails the build when one fails.
- [ ] Seed data for staging includes at least two tenants; smoke test logs in as each.
- [ ] Deploy logs contain no tenant data or tokens (grep the last run).
- [ ] A failing nightly run notifies a human, not a dead channel.
- [ ] Dependency audit fails on high or critical issues with a documented exception process.
- [ ] Workflow permissions are least-privilege (read-only by default, elevated per job).

## Disaster scenarios to rehearse
1. Bad release: roll back. 2. Bad migration: restore plan or forward fix. 3. Leaked secret: rotate,
   redeploy, review logs. 4. Host outage: how long to rebuild elsewhere from the repo and backups?
5. Deploy credentials lost: second admin path exists.
Write the outcome of each rehearsal in `disaster-recovery/` with the date.
