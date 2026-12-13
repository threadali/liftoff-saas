# Audit log, runbooks and incidents

## Audit log vs debug log
| | Debug/app log | Audit log |
|---|---|---|
| Purpose | engineers diagnose | accountability, customer and compliance evidence |
| Content | technical events | who, what, which resource, which tenant, when, from where, result |
| Mutability | rotated freely | append-only, tamper-evident |
| Retention | days to weeks | months to years per policy |
| Readers | engineers | tenant admins (own tenant only), staff via an audited path |

## Audit event shape
`id, ts, tenant_id, actor_type (user|staff|system|api_key), actor_id, action (noun.verb), target_type,
target_id, outcome (success|denied|error), ip, user_agent, request_id, changes (field names and
old/new ids, not sensitive values)`.
Always record: sign-in and failed sign-in, role/permission changes, invites, API key create/revoke,
billing and plan changes, data export and deletion, staff impersonation start/stop, setting changes.

## Design options
| Option | Pros | Cons |
|---|---|---|
| Table in the main database, insert-only role | simple, transactional with the change | grows; restrict update/delete via database permissions |
| Separate store or stream | isolation, long retention | consistency work |
| Hash-chained rows | tamper evidence | more code; do only if customers ask |
Recommendation: insert-only table, partitioned by time, written in the same transaction as the
action; export to cold storage after the hot window.

## Example A: SQL (illustrative)
```sql
CREATE TABLE audit_events (id bigserial, tenant_id uuid NOT NULL, ts timestamptz NOT NULL DEFAULT now(),
  actor_id text, action text NOT NULL, target_type text, target_id text, outcome text, meta jsonb);
CREATE INDEX ON audit_events (tenant_id, ts DESC);
REVOKE UPDATE, DELETE ON audit_events FROM app_role;
```
## Example B: application layer
One `audit.record(ctx, action, target, outcome)` function called by services, never by controllers
ad hoc; the context supplies tenant and actor.
## Example C: serverless
Write events to a managed append-only stream or table with a retention policy; tenants read through
a scoped query endpoint.

## Runbook template (`ops/runbooks/<symptom>.md`)
1. Symptom and which alert points here.
2. Impact: who is affected (all tenants, one tenant, one plan).
3. First checks (3-5 commands or dashboards).
4. Likely causes with a fix for each; how to roll back the last release.
5. Escalation: who, when, how.
6. After: what to record in the incident notes.
Starter runbooks: high error rate, slow database, queue backlog, failed payments spike, webhook
failures, certificate or domain expiry, suspected data leak, deploy rollback.

## Incident process
1. Declare: one owner (incident lead), one channel, a start time.
2. Stabilise first (roll back, flag off), investigate second.
3. Communicate: status page update within 15 minutes for customer-visible impact, then every 30-60.
4. Resolve and confirm with the same check that detected it.
5. Blameless review within 5 working days: timeline, cause, what detected it, what slowed us,
   actions with owners and dates (`docs/07-operations/`).
6. Suspected personal-data breach: involve `compliance-privacy` immediately; notification deadlines
   depend on the region (verify live, as of 2026-12-13, with a lawyer).

## Status page
Separate from your own infrastructure so it survives your outage; components match what users
know (sign-in, app, API, billing); subscribe option; history shown.

## Pitfalls
- Runbooks written once and never exercised; run a game day twice a year.
- Audit events that include secrets or full personal data.
- Audit writes outside the transaction, so actions can succeed unrecorded.
- Staff impersonation not logged under the staff identity.

## Test checklist
- [ ] Each sensitive action in the list above produces exactly one audit event.
- [ ] Tenant B's admin cannot list, filter, export or count tenant A's audit events (negative test).
- [ ] The application role cannot update or delete audit rows.
- [ ] A denied cross-tenant access attempt is audited with the actor's own tenant.
- [ ] Impersonation shows staff id and reason in the log.
- [ ] A fire drill: follow one runbook with someone who did not write it; fix what was unclear.
