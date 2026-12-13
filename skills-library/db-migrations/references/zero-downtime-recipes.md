# Zero-downtime recipes

Lock and behaviour details differ per database engine and version. The recipes show the pattern; check
the chosen engine's current documentation for exact lock levels (verify live, note date and source).

## Classification
| Change | Risk | Pattern |
|---|---|---|
| Add nullable column | Low | One step |
| Add column with default | Low to medium (older engines rewrite the table) | Add nullable, backfill, then set default/NOT NULL |
| Add table | Low | One step |
| Add index | Medium (blocks writes on some engines) | Build concurrently / online |
| Add unique constraint | Medium | Build unique index online, then attach as constraint |
| Add foreign key | Medium | Add unvalidated, validate separately |
| Add NOT NULL | Medium | Backfill, add check unvalidated, validate, then set NOT NULL |
| Rename column/table | High | Expand-contract (never a direct rename in a live system) |
| Change column type | High | New column, dual write, backfill, switch, drop |
| Drop column/table | High | Stop reading, stop writing, wait a release, backup, drop |
| Backfill data | Medium | Batched job, not inside the schema migration |
| Enum value add/remove | Medium | Prefer text + CHECK or lookup table; adding is easy, removing is expand-contract |

## Recipe: rename a column (`name` to `title`)
1. Release 1 (expand): add `title` nullable. App writes both `name` and `title`, reads `name`.
2. Backfill `title = name` in batches. Verify `count(*) where title is distinct from name = 0`.
3. Release 2: app reads `title` (flag), still writes both. Watch errors for a few days.
4. Release 3 (contract): stop writing `name`; later migration drops `name` after a backup.

## Recipe: change a type (`amount` float to integer minor units)
Add `amount_minor bigint`; dual-write with a documented rounding rule; backfill; compare totals per tenant
(sum of old rounded equals sum of new); switch reads; drop old. Keep a reconciliation query in the PR.

## Recipe: add NOT NULL safely (PostgreSQL-style example)
```sql
ALTER TABLE project ADD COLUMN owner_id uuid;                          -- step 1, instant
-- backfill in batches (see backfills file)
ALTER TABLE project ADD CONSTRAINT owner_not_null CHECK (owner_id IS NOT NULL) NOT VALID;
ALTER TABLE project VALIDATE CONSTRAINT owner_not_null;                -- scans, but does not block writes
ALTER TABLE project ALTER COLUMN owner_id SET NOT NULL;                -- fast because a valid check exists
```

## Recipe: add an index without blocking writes (PostgreSQL-style)
```sql
CREATE INDEX CONCURRENTLY project_tenant_status ON project (tenant_id, status);
-- cannot run inside a transaction block; failed builds leave an invalid index to drop and retry
```
Other engines have online DDL options with different limits: check the docs for the chosen product.
Always put `tenant_id` first for tenant-scoped query patterns, and look at the plan afterwards.

## Recipe: add a foreign key
```sql
ALTER TABLE task ADD CONSTRAINT task_project_fk FOREIGN KEY (tenant_id, project_id)
  REFERENCES project (tenant_id, id) NOT VALID;
ALTER TABLE task VALIDATE CONSTRAINT task_project_fk;
```

## Recipe: split or merge tables
Create the new table, dual-write through the repository layer (or a trigger as a stop-gap), backfill,
compare counts and checksums per tenant, flip reads behind a flag, stop dual-write, retire the old table
later. Keep the tenant key and its indexes on both.

## Recipe: drop a column or table
1. Search the code, reports, exports, dashboards, BI queries and jobs for readers and writers.
2. Remove the readers; deploy; wait a full release cycle.
3. Remove the writers; deploy.
4. Snapshot or archive the data; record where it went.
5. Drop in a later migration with a header stating the rollback is "restore from archive".

## Migration file header (use in every migration)
```
-- Purpose:    why this change exists, link to REQ/TASK
-- Phase:      expand | migrate | contract
-- Reversible: yes/no; rollback: exact steps or "restore from snapshot taken at <step>"
-- Locks:      expected lock type and duration; tested on a dataset of <size> in <time>
-- Compatible: previous app release works with this schema: yes (tested <date>)
```

## Never
- Edit an applied migration; write a new one.
- Mix a long backfill and schema change in one transaction.
- Rename or drop in the same release that stops using the old shape.
- Run a production migration from a developer laptop outside the approved process.
- Rely on ORM auto-sync of the schema in production.
