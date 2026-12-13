---
name: db-migrations
description: Write and run safe schema and data migrations across environments and tenants - expand/migrate/contract, zero-downtime changes, batched backfills, lock-aware DDL, rollback plans and many-tenant runners. Use for any schema change, data backfill, index build, rename, type change or migration across tenant schemas or databases.
---
# DB migrations

Rules in `.claude/rules/database.md` apply: versioned migrations in git, never edit an applied one,
expand then migrate then contract, destructive changes need a plan and approval.

## Procedure
1. **Classify the change** (table in `references/zero-downtime-recipes.md`): additive and safe, rename,
   type change, drop, backfill, constraint, index, or long-locking.
2. **Check the release shape**: can the previous app version run against the new schema (and the new
   app against the old)? If not, split into expand, migrate, contract across separate releases.
3. **Expand**: add the new column/table/index in a form old code ignores (nullable or defaulted,
   concurrent index build, constraint added unvalidated then validated).
4. **Migrate**: deploy code that writes both shapes; backfill in batches (idempotent, resumable,
   throttled, tenant-aware, run outside the request path); verify counts; switch reads behind a flag.
5. **Contract**: in a later release, drop the old shape once nothing reads it and a backup exists.
6. **Write the migration header**: purpose, reversible or not, rollback steps, expected lock and duration.
7. **Rehearse** on a production-sized anonymised copy for big tables; capture the timing and lock behaviour.
8. **Run in production as a human-approved step** (the bash guard blocks it for the agent); take
   backup/snapshot first; watch locks and replica lag; have the stop command ready.
9. **Many tenant schemas or databases**: one runner, per-tenant version record, continue past a failed
   tenant, report, never leave a tenant half-migrated (`references/many-tenants-and-rollback.md`).
10. Update the data dictionary and ERD if scaffolded (`data-architect`).

## Questions for the user (with defaults)
- "Is a few minutes of downtime acceptable for this change?" Default: no; use zero-downtime steps unless the table is small.
- "Is there a quiet time window?" Default: low-traffic hours, but design as if there is none.
- "Do we have a recent verified backup?" Default: take one first; no destructive step without it.
- "Can old data be dropped or must it be archived?" Default: archive for one release, then drop.

## Done when
- The previous release still works against the migrated schema (tested).
- Backfill finished, verified by count and sampled rows, and resumable if interrupted.
- Rollback steps are written and, for risky ones, rehearsed.
- Dictionary/ERD updated; migration applied in staging first; production run approved and logged.
- Tenant negative tests still pass (new tables have the tenant key, indexes and policies).

## Load more
- `references/zero-downtime-recipes.md`: classification table; step-by-step recipes for add column, rename, type change, drop, NOT NULL, FK, index, enum, split table.
- `references/backfills-and-data-migrations.md`: batching code (SQL, Django, Laravel), progress tracking, verification, feature-flag read switch.
- `references/many-tenants-and-rollback.md`: tenant-fleet runner, failure policy, rollback and restore, approval and runbook templates, tests.
- Related: `tenancy-architect`, `data-architect`, `ci-cd-deploy`, `regression-guard`.
