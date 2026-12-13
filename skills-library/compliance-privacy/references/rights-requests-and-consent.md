# Rights requests, consent and offboarding

## Requests to support
Access/export, correction, deletion, restriction, objection, portability. Deadlines and wording
depend on the region (verify live, as of 2026-12-13, with a lawyer). Build one request record:
`id, tenant_id, subject, type, verified_at, due_at, status, handled_by, evidence`.

## Who is the controller?
For business customers, usually the customer decides what is collected and you process on their
behalf (processor) under a DPA; for your own accounts and marketing you decide (controller). When
an end user asks you directly about a tenant's data, route to the tenant admin unless the contract
says otherwise. Record the answer per data type; confirm with a lawyer.

## Flow options
| Flow | Self-service | Admin-assisted |
|---|---|---|
| User export | button in settings | support runs a scoped job |
| User deletion | button with password/MFA confirm and grace period | support after identity check |
| Tenant export | tenant owner only | staff via audited path |
| Tenant deletion | owner confirm plus delay, second approver for staff | ditto |
Recommendation: self-service for users and tenant owners; support path only after verified identity;
a 7-14 day grace period for deletion so mistakes can be undone.

## Export contents
Machine-readable (JSON or CSV), all data about that subject, includes files by link, excludes other
people's data and other tenants' data, delivered through an expiring authenticated link, never email
attachments with personal data. The export job takes `tenant_id` from the verified session.

## Deletion propagation checklist
Primary database; files; search index; caches; queues; analytics; email/marketing lists; support
tools; AI provider stored data; error tracker; logs (pseudonymous ids); backups (age out); payment
provider (keep what tax law requires, state it).

## Consent
- Only needed where the legal basis is consent (marketing email, non-essential cookies, some
  analytics). Essential service data uses another basis; do not ask for consent you do not need.
- Store: who, what, when, wording version, source. Withdrawal is as easy as giving.
- Consent state checked server-side before sending marketing or loading optional trackers.
- Region handling: apply the strictest rule you serve unless you can reliably detect region.

## Example A: deletion job (illustrative)
```
request = verify(request_id); ctx = tenant_context(request.tenant_id)
for store in [db, files, search, cache, analytics, email_list]: store.delete_subject(ctx, subject)
audit.record(ctx, 'privacy.delete', subject, 'success')
```
## Example B: consent table (illustrative)
```sql
CREATE TABLE consents (tenant_id uuid, user_id uuid, purpose text, granted bool, wording_version text, at timestamptz);
```
## Example C: serverless
Queue the request, run per-store deleters as idempotent functions, retry on failure, finish only
when all report done.

## Tenant offboarding
Notice, export window (default 30 days), deletion after the window, written confirmation, backups
age out, subprocessors notified where required, billing records retained as the law requires.

## Children and special cases
If users may be children or you process sensitive categories, stop and get specialist advice before
building.

## Pitfalls
- Deletion that skips the search index or analytics.
- Export that leaks another user's comments or another tenant's rows through a shared join.
- Unverified requests: attackers can request someone else's data.
- Consent banner that loads trackers before the choice.
- Support staff exporting data by hand without an audit event.

## Test checklist
- [ ] Export for user U1 in tenant A contains only U1's data; no rows from tenant B or other users.
- [ ] Tenant B owner calling tenant A's export or delete endpoint is denied and logged (negative test).
- [ ] Deletion removes data from every store in the checklist; verify each with a query.
- [ ] Grace period: restoring within the window works; after the window it is gone.
- [ ] Unverified request cannot trigger export or deletion.
- [ ] Marketing email is not sent when consent is absent or withdrawn.
- [ ] Export links expire and cannot be used by another account.
