# Backfills and data migrations

## Principles
Batched, resumable, idempotent, throttled, observable, tenant-aware, and outside the request path.
A backfill is a job (see `background-jobs`), not part of the deploy command.

## Shape of a good backfill
1. Select a small batch by primary key range or by `WHERE new_col IS NULL ORDER BY id LIMIT N`.
2. Update in a short transaction (hundreds to a few thousand rows, tune by measuring).
3. Record progress (last id, counts) in a table so a restart continues, not restarts.
4. Sleep or adapt by replica lag and lock waits; stop on error budget; log per batch.
5. Verify at the end with a count and a checksum or sampled comparison.
6. Make it safe to run twice (set values only where they differ, or `WHERE new_col IS NULL`).

```sql
-- SQL, illustrative: one batch
WITH batch AS (SELECT id FROM project WHERE title IS NULL ORDER BY id LIMIT 1000 FOR UPDATE SKIP LOCKED)
UPDATE project p SET title = p.name FROM batch WHERE p.id = batch.id;
```
```python
# Django, illustrative management command
def handle(self, *a, **o):
    while True:
        ids = list(Project.objects.filter(title__isnull=True).values_list("id", flat=True)[:1000])
        if not ids: break
        Project.objects.filter(id__in=ids).update(title=F("name"))
        BackfillProgress.touch("project_title", len(ids)); time.sleep(0.05)
```
```php
// Laravel, illustrative: chunkById keeps memory flat and is resumable
Project::whereNull('title')->chunkById(1000, fn($rows) =>
    $rows->each(fn($p) => $p->forceFill(['title' => $p->name])->saveQuietly()));
```
Use `update` statements over loading models when you can; skip model events and notifications during
backfills (no emails, no webhooks fired by a backfill).

## Tenant-aware backfills
- Pooled: run across all tenants by id ranges; per-tenant progress is optional but helps support.
- Schema/database per tenant: loop tenants, one transaction scope per tenant, record per-tenant status;
  a failure in tenant N is recorded and the loop continues.
- Avoid one huge tenant monopolising workers: cap batch size per tenant and interleave.

## Verification queries (write them before running)
- Row counts old vs new per tenant.
- `SELECT count(*) FROM t WHERE new IS DISTINCT FROM transform(old)` equals zero.
- Sum of money columns per tenant before and after.
- Sampled rows compared by hand for the first run on production.
Attach results to the change request.

## Switching reads
Feature flag per tenant or percentage: `read_from_new = flag(tenant)`. Roll out to internal tenants, then
10 percent, then all; keep dual write until stable; a flag flip is the rollback.

## Data fixes (one-off corrections)
Treat as migrations: script in git, reviewed, dry-run mode that prints affected counts per tenant, runs in
a transaction where possible, writes an audit row, snapshot first. No ad hoc SQL in a production console
without a second pair of eyes and a log.

## Data import and seeds
Seeds and fixtures are fake data only. Reference data (plans, countries) ship as idempotent upserts keyed by
a stable key. Never copy production data to development; use anonymised, generated or synthetic datasets.

## Anonymised test dataset for rehearsals
Generate synthetic rows with realistic skew (a few huge tenants, many small ones), realistic text
lengths and null patterns. If you must start from production shape, mask personal fields irreversibly and
review the result before sharing. Run EXPLAIN before and after for the hot queries.

## Monitoring during a run
Watch lock waits, replica lag, connection count, error rate, p95 latency, disk and WAL/redo growth. Have a
kill switch (a flag the loop checks each batch) and a documented way to resume.

## Pitfalls
- A single `UPDATE` over a whole large table (long lock, huge log, replica lag).
- Backfills that fire triggers or callbacks, spamming emails or rewriting `updated_at` for everyone.
- Forgetting soft-deleted rows or rows created during the backfill (run a final catch-up pass after dual write is on).
- Migrations that import application models whose code changes later, which breaks old migrations; use
  frozen minimal definitions or raw SQL inside migrations.
- Ignoring time zone and encoding conversions when copying text and dates.
