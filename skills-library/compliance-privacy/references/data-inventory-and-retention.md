# Data inventory and retention

## Inventory table (one row per field or group)
| Data | Class | Purpose | Legal basis (ask a lawyer) | Stored where | Retention | Access | Leaves region? |
|---|---|---|---|---|---|---|---|
| email | personal | sign-in, receipts | contract | users table, email provider, logs? | account life + 30 days | support, owner | check provider |
| password hash | credential | auth | contract | users table | account life | nobody directly | no |
| IP address | personal | security | legitimate interest | audit log, edge logs | 90 days | security | check |
| uploaded files | tenant content | the service | contract | object storage | tenant life + purge window | tenant admins | check |
| AI prompts/outputs | tenant content | feature | contract | provider, own log? | per provider terms | - | check |
Fill from the real schema, not from memory: list tables and columns, then ask of each "is it about
a person?".

## Classification (simple)
1. Public. 2. Internal. 3. Tenant confidential (business data). 4. Personal data. 5. Sensitive
(payment, health, ids, children, precise location). Higher class means: encryption, narrower access,
shorter retention, no use in analytics or logs. Anything in class 5 needs a specialist decision.

## Places people forget
Logs, error trackers, analytics, session recordings, support tools and screenshots, email service
history, data warehouse copies, search indexes, caches, queues and dead-letter queues, backups,
exports left in storage, test fixtures copied from production, AI provider logs, browser storage.

## Retention schedule (starting defaults, adjust with the owner)
| Data | Default | Then |
|---|---|---|
| Active account data | while the account is active | delete or anonymise within 30 days of closure |
| Soft-deleted rows | 30 days | hard delete |
| Application logs | 30 days | delete |
| Audit log | 1-2 years or contract | archive then delete |
| Backups | 30-35 days rolling | expire; document that deletion reaches backups at expiry |
| Billing records | as tax law requires (verify live, as of 2026-12-13, per country) | delete after |
| Marketing leads | 12 months without activity | delete |

## Purge patterns
- Prefer per-tenant partitioning or a tenant key on every table so offboarding is one scoped job.
- Scheduled job: select expired rows by tenant in batches, delete, record counts in the audit log.
- Soft delete then hard delete; make sure unique constraints do not block re-signup.
- Cascade carefully: files, indexes, caches, analytics profile, third-party tools by API.
- Cryptographic erasure: per-tenant encryption keys let you destroy the key to make backups
  unreadable; only worth it for strict customers (adds key-management work).

## Example A: SQL purge (illustrative)
```sql
DELETE FROM items WHERE tenant_id = :tenant AND deleted_at < now() - interval '30 days';
```
## Example B: job skeleton
```
for tenant in tenants_with_expired_data(): purge(tenant, batch=1000); audit.record(...)
```
## Example C: object storage
Lifecycle rules for temp exports (expire after 7 days); prefix per tenant so deletion is a prefix delete.

## Data residency
Options: one region for all; region chosen per tenant at signup (hard to change later); separate
deployments per region. Tradeoff: per-tenant regions mean routing, backups, logs and support tools
all need regional handling. Promise only what you can show in the inventory.

## Pitfalls
- Inventory written once and never updated; add it to the definition of done for schema changes.
- "We delete on request" with no job, so nothing is deleted.
- Anonymisation that can be reversed by joining another table.
- Analytics holding raw email or names.
- Copying production data to staging.

## Test checklist
- [ ] A test diffs schema columns against the inventory and fails on unknown personal columns.
- [ ] Retention job removes only expired rows and only for the targeted tenant.
- [ ] After tenant deletion, queries by tenant id return nothing in every store (db, files, search, cache).
- [ ] Re-signup with the same email works after deletion.
- [ ] Logs and analytics for a deleted user contain no direct identifiers.
- [ ] Expired exports vanish from storage.
