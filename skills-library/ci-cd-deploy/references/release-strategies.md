# Release strategies, migrations and rollback

## Decision guide
| Strategy | How it works | Downtime | Rollback speed | Cost/complexity | Fits |
|---|---|---|---|---|---|
| Atomic symlink (shipped) | upload to new release dir, switch a symlink, reload | near zero | seconds (switch back) | lowest | one or few servers |
| Rolling | replace instances a few at a time | none if healthy instances remain | minutes | medium | several instances, containers |
| Blue/green | full second environment, flip traffic | none | seconds (flip back) | double capacity during release | higher stakes, stateless apps |
| Canary | send 1-10% of traffic to the new version, watch, widen | none | seconds (route back) | needs traffic splitting and good metrics | large user base |
| Platform "instant rollback" (managed/serverless) | platform keeps previous builds | none | seconds | lowest, but platform-specific | managed hosts |

Recommendation: start with whichever your host gives for free (symlink on a server, instant
rollback on a managed platform). Add canary only when you have per-version error metrics
(`observability`).

## Migrations and releases (expand, migrate, contract)
1. **Expand:** add the new column/table/index in a way the old code ignores. Deploy migration first.
2. **Release:** new code writes both old and new shapes (or reads new, falls back to old).
3. **Backfill:** in batches, idempotent, resumable, with a throttle.
4. **Contract:** in a later release, once nothing reads the old shape, drop it. Needs approval.
Never rename or drop in one step. Long locks on large tables: use the database's online/concurrent
index and column options (check your engine's docs). Rollback of code must still work against the
migrated schema; that is the test of a safe migration.

## Rollback plan (write before the first release)
- What triggers it: failed health check, error rate above threshold for N minutes, failed smoke test.
- How: command, who can run it, expected duration.
- What does not roll back: data written by the new version, emails sent, payments taken, external
  webhooks. List them per feature; use flags (`feature-flags`) to switch behaviour off instead.
- Keep at least N previous releases on disk or in the registry (default 5).

## Health checks
- Liveness: process is up. Readiness: database and critical dependencies reachable.
- The deploy script waits for readiness on the **new** release before switching traffic, then
  checks again after the switch (`scripts/health-check.sh`).
- Smoke tests: login, load the dashboard, one read and one write as a test tenant, one billing
  webhook in test mode (`workflows/smoke-tests.yml`).

## Example A: server with symlink (illustrative)
```bash
ln -sfn "$RELEASE_DIR" "$APP_ROOT/current.tmp" && mv -Tf "$APP_ROOT/current.tmp" "$APP_ROOT/current"
sudo systemctl reload app || { ln -sfn "$PREV" "$APP_ROOT/current"; exit 1; }
```
## Example B: container platform rolling update (illustrative)
Set a readiness probe, `maxUnavailable: 0`, and a rollout command that waits for status; on failure
run the platform's undo for the previous revision. Check current syntax in the platform docs.
## Example C: serverless / managed (illustrative)
Deploy creates an immutable version; production alias points to it; rollback re-points the alias.
Run migrations as a separate job before alias switch.

## Background work during a release
- Jobs enqueued by the old version must be understood by the new one (versioned payloads).
- Drain or pause workers for incompatible changes; do not deploy workers and web out of order
  without checking the payload contract.
- Scheduled jobs: make sure two versions do not both run the same schedule.

## Test checklist
- [ ] Deploy a deliberately broken build to staging: health check fails and release is not activated.
- [ ] Roll back on staging; time it; app serves traffic with the migrated schema.
- [ ] Old code runs against the expanded schema (run the previous release's tests on it).
- [ ] After release, a smoke test as tenant A cannot see tenant B's data.
- [ ] In-flight requests and queued jobs survive a release without errors.
- [ ] Backup restore drill logged (date, duration, who).
