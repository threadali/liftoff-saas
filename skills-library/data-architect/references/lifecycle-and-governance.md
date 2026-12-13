# Data lifecycle and governance

## Retention table (fill per entity; confirm legal minimums with counsel)
| Data | Keep while | After cancel | After deletion request | Notes |
|---|---|---|---|---|
| Tenant content | subscription active | 30-day grace then purge (default) | purge within the stated window | export offered first |
| Users and memberships | active | anonymise or delete | delete or anonymise | keep audit pointers without personal data |
| Invoices and payment records | as local tax rules require | keep | keep what law requires, drop the rest | verify jurisdiction |
| Audit logs | defined period (for example 12 months) | keep for the period | redact personal fields if allowed | append-only |
| Backups | rotation period | ages out | ages out; document it | state this in the privacy text |
| Analytics events | defined period | aggregate | delete by user key | needs a deletion API |
| Logs | short (days to weeks) | n/a | n/a | no personal data in logs |
A purge job per entity, tenant-scoped, idempotent, with a dry-run mode, a receipt row and an alert on failure.

## Export
Per-tenant export job: scoped path only, includes files, machine-readable (JSON/CSV) plus a readme of
the schema, expiring signed link, audit row, size caps and rate limit. Test that the export of tenant A
never contains tenant B's rows.

## Backups and restore
- Automated backups with point-in-time recovery where the store offers it (verify live).
- **A backup that was never restored is not a backup**: schedule a restore drill (for example quarterly)
  into a scratch environment and record the time it took (the real recovery time).
- Per-tenant restore in a pooled model: restore to a scratch database, extract that tenant's rows,
  re-insert via the scoped path. Write and rehearse the script before the first request arrives.
- Encrypt backups; limit who can restore; never restore production data to dev (database rule), use
  anonymised copies.

## Reporting copy
Run analytics on a read replica or warehouse copy, not the primary. Copy only needed columns; carry the
tenant key; exclude secrets and raw personal data; restrict roles. Document refresh cadence in the dashboard.

## Data dictionary
One file per table or domain in `database/dictionaries/` (if scaffolded): purpose, owner, tenant-owned
yes/no, personal data yes/no, retention, columns, enums with meanings, relationships. Update in the same
commit as the migration. Personal-data flags feed `compliance-privacy`.

## Data quality
Constraints first (not null, check, unique, FK). Validation at the boundary with schemas. Nightly
integrity checks for cross-store drift (counts by tenant between source and derived stores). Alerts, not
dashboards nobody reads.

## Scale-up ladder (apply in order; stop when the trigger is solved)
1. Right indexes and query fixes (check the plan). 2. Cache hot reads. 3. Read replica for reports.
4. Partition big append tables by time or tenant. 5. Move one workload to a specialised store.
6. Shard pooled tenants across databases by tenant key. Each step is a measured response, not a guess
(see `performance-scaling`).

## Tests
- Deleting a tenant removes rows, files, search entries and cache keys (check each store).
- Export of A excludes B. Purge job is idempotent and resumable.
- Restore drill script runs green in CI against a small fixture.
- Derived store rebuild from the source matches counts per tenant.
- Soft-deleted rows never appear in lists, counts, exports or search.

## Pitfalls
- Retention nobody enforces; deletion that forgets files, caches or search indexes.
- Analytics events that contain personal data with no deletion path.
- Backups that include data of deleted tenants forever without disclosure.
- Free-form JSON becoming the real schema with no validation.
- A "global" table that quietly holds tenant data.
