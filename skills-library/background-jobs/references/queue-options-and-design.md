# Queue options and job design

Product names and limits change; verify live (with date and source) before committing to one.

## Mechanism comparison
| Option | Good when | Limits | Notes |
|---|---|---|---|
| Database-backed queue (jobs table, `SKIP LOCKED` style claim) | Small to medium volume, want transactional enqueue with business data | Throughput, polling load | Simplest; solves the outbox problem for free |
| In-framework queue with a broker (cache/message broker) | Typical SaaS workloads | Broker operations, durability settings | Check persistence and retry semantics of the chosen broker |
| Managed cloud queue | No infrastructure to run, bursty load | At-least-once delivery, vendor limits on size, delay, ordering | Idempotency is mandatory |
| Workflow engine (durable execution) | Multi-step, long-running, human-in-loop, sagas | Learning curve, vendor/runtime lock-in | Use for onboarding, billing flows, AI pipelines when steps need durable state |
| Cron / scheduler service | Periodic tasks | Missed run policy, overlapping runs | Always pair with a lock |
| Serverless functions on events | Spiky, simple tasks | Time limits, cold starts, concurrency caps | Check max run time against your longest job |
Default: reuse the framework's queue with the existing database or cache; add a workflow engine only
for flows that must survive days.

## Job contract (illustrative)
```json
{ "job_id": "j_01H...", "type": "export.generate", "schema_version": 2,
  "tenant_id": "t_123", "actor_id": "u_9", "idempotency_key": "export:t_123:2026-12-13",
  "refs": { "export_id": "e_77" }, "enqueued_at": "2026-12-13T09:00:00Z", "attempt": 0 }
```
Rules: ids and references, never big payloads or secrets; version the shape so old jobs in the queue
still run after a deploy; the worker loads current data by id (state may have changed).

## Tenant context in the worker
```ts
// TypeScript, illustrative
worker.process(async (job) => {
  const { tenantId, actorId } = job.data;
  await tenantContext.run({ tenantId, userId: actorId, system: true }, async () => {
    const exp = await exports.findById(job.data.refs.exportId);   // scoped repository: wrong tenant = not found
    await generate(exp);
  });
});
```
```python
# Celery/RQ-style, illustrative
@task(bind=True, max_retries=5)
def generate_export(self, tenant_id, export_id):
    with tenant_context(tenant_id):                 # sets and always clears the context
        Export.objects.get(id=export_id).generate()
```
```php
// Laravel, illustrative: tenant id on the job, context set in handle() and cleared in a finally
public function handle(): void { tenancy()->run($this->tenantId, fn() => Export::findOrFail($this->exportId)->generate()); }
```
Context must be cleared after every job; a leaked "current tenant" is a cross-tenant bug.

## Idempotency patterns
| Pattern | Use |
|---|---|
| Unique constraint on (tenant, kind, key) | "Send welcome email once" |
| State machine with compare-and-set (`WHERE status = 'queued'`) | Exports, imports |
| Upserts keyed by natural key | Sync jobs |
| Provider idempotency key | Payments, emails, API creates |
| Dedupe window in the queue | Debounced work (reindex a document) |
Test: run the handler twice with the same payload and assert the side effect count is one.

## Transactional outbox
Write the job request (or event) in the same transaction as the business change, then a relay publishes it.
With a database-backed queue this is the same table. With an external broker use the `outbox` table
pattern from `data-architect`; the relay is idempotent and the consumer dedupes by event id.

## Scheduled jobs
- One scheduler, one lock: `INSERT ... ON CONFLICT DO NOTHING` row per (job, run window) or an advisory lock.
- Explicit time zone (UTC in the scheduler; local time handled in the job for per-tenant schedules).
- Per-tenant schedules (daily report at 8 am local): a frequent dispatcher job fans out tenant jobs with dedupe keys.
- Missed runs: define catch-up (run once) vs skip. Show `last_run_at` and `last_status` in the admin console.
- Trial expiry, dunning, retention purge, usage aggregation, reconcile jobs are typical SaaS schedules.

## Fan-out and batching
Parent job lists tenants or ids and enqueues children in chunks; children are small and idempotent;
the parent records totals so completion can be reported. Do not process millions of rows in one job.

## When to use a workflow engine
Steps that wait for humans, external callbacks or days; compensation on failure (saga); needing replay of
history. Keep each step a normal idempotent job and the workflow definition in code under version control.
