---
name: db-migrations
description: Write and run safe schema and data migrations across environments and tenants - expand/contract, backfills, zero-downtime changes, rollback plans. Use for any schema change, data backfill or migration across many tenant databases or schemas.
---
# DB migrations

1. Classify: additive (safe) · rename/type change/drop (needs expand–contract) · data backfill ·
   long-locking (needs online strategy).
2. Expand → migrate → contract:
   add new column/table (nullable or defaulted) → deploy code writing both → backfill in batches →
   switch reads → deploy → drop old in a later release.
3. Backfills: batched, resumable, idempotent, throttled; per tenant if silo/schema-per-tenant;
   progress logged; run outside request path.
4. Many tenant schemas/databases: one migration runner, records per-tenant version, continues past a
   failed tenant and reports, never leaves a tenant half-migrated.
5. Every migration file states: purpose, reversible?, rollback steps, expected lock/time.
6. Test against a production-sized anonymized dataset when tables are large.
7. Production run is a human-approved step (bash-guard blocks it for the agent).
Update the data dictionary and ERD if scaffolded (`database` module).
