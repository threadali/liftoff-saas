# Optimization patterns (examples, adapt to the project's stack)

Order of attack: measure, find the dominant cost, fix it, measure again.

## 1. Database
### Find the problem
- Enable the slow query log or the engine's statistics view in staging; sort by total time, not only by single slowest.
- Read the query plan. Red flags: full table scan on a large table, sort on disk, nested loop over many rows, large row estimates that are wrong.

### Index rules
- Tenant-scoped tables: composite index starting with `tenant_id`, then the filter or sort column.
- Index foreign keys. Partial or filtered indexes for "active" rows if the engine supports it.
- Do not index everything: each index slows writes and uses space. Remove unused ones after measuring.
```sql
-- example
CREATE INDEX idx_tasks_tenant_status_created ON tasks (tenant_id, status, created_at DESC);
```

### N+1 queries
Symptom: one query for a list plus one per row. Fix: join or batch load (`WHERE id IN (...)`). Detect with a test that counts queries per request and fails above a threshold.
```ts
// example: batch instead of loop
const owners = await db.many('select * from users where id = any($1) and tenant_id=$2', [ids, ctx.tenantId]);
```
```python
# example (Django-style): select_related / prefetch_related instead of per-row access
tasks = Task.objects.for_ctx(ctx).select_related("owner").prefetch_related("labels")
```

### Pagination
Use keyset (cursor) pagination for large lists: `WHERE (created_at, id) < (:c, :i) ORDER BY created_at DESC, id DESC LIMIT 50`. Offset gets slower with depth. Cap page size server-side.

### Counts and aggregates
Exact counts on huge tables are expensive. Options: cached counts refreshed by jobs, approximate counts labelled as such, summary tables updated by events.

### Writes
Batch inserts, avoid long transactions, keep locks short, run backfills in small batches with pauses, create indexes concurrently where the engine allows.

## 2. Caching
| Layer | Good for | Danger |
|---|---|---|
| HTTP and CDN cache | Public, static assets and pages | Caching personalized pages for others |
| Application cache (memory or shared store) | Computed results, permissions, settings | Stale data, missing tenant in key |
| Database-side (materialized views, summary tables) | Heavy reports | Refresh lag |
| Client cache | Repeat views | Stale UI after changes |
Rules: key = tenant + user scope if content differs + version + parameters; set a TTL; invalidate on write explicitly; never cache error responses by accident; log hit rate. Test that tenant B never receives tenant A's cached value.
```ts
// example key builder
const key = (ctx, name, args) => `v3:${ctx.tenantId}:${name}:${hash(args)}`;
```
Protect against stampedes: one refresh at a time (lock or request coalescing), jittered TTLs.

## 3. Payload and API
- Return only needed fields; allow field selection or smaller list shapes.
- Compress responses; use conditional requests (ETag or last-modified) where useful.
- Batch endpoints for chatty clients; avoid sequential waterfalls.
- Limit and validate list sizes, export sizes and upload sizes.

## 4. Background work
- Anything over about a second, or dependent on a third party, becomes a job; return an accepted status and show progress.
- Jobs are idempotent, carry the tenant id, retry with backoff, have a dead-letter queue and per-tenant concurrency caps.
- Schedule heavy periodic work off-peak and spread by tenant to avoid synchronised spikes at the top of the hour.

## 5. Frontend
- Measure first: bundle size by route, long tasks, image weight, number of requests.
- Split code by route; lazy-load rarely used parts; compress and size images; font loading strategy; avoid layout shift by reserving space.
- Virtualize very long lists; debounce search inputs; show skeletons and progress for anything over a second.
- Third-party scripts are the usual hidden cost; audit and defer.

## 6. External calls
Timeouts on everything; circuit breaker or fast failure; parallelize independent calls; cache provider responses where terms allow; fall back gracefully.

## 7. Search
Start with database search and indexes; move to a search engine only when needed. Index per tenant or filter by tenant in every query; rebuild paths and deletion propagate.

## 8. Application-level
Reuse connections (pooling) with a sensible cap; avoid per-request heavy initialisation; stream large responses; watch memory growth in long-running workers.

## 9. Verify each change
Run the same benchmark, compare p95 and error rate, run the full test suite and cross-tenant tests, and record the numbers. Revert changes that did not move the metric.
