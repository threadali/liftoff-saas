---
name: background-jobs
description: Design queues, workers, scheduled jobs, workflows and event processing that are idempotent, retry-safe, tenant-aware, fair and observable. Use for emails, imports, exports, webhooks, AI processing, reports, billing syncs, cron-style tasks or anything slow, async or that must survive a restart.
---
# Background jobs

A job runs later, elsewhere, possibly twice, possibly out of order, and with no browser attached. Design
for that. The tenant rule applies: payloads carry the tenant id and the worker re-establishes context
before touching data (`.claude/rules/tenancy.md`).

## Procedure
1. **List the async work**: what must not block a request (email, export, AI call, import, image
   processing), what must happen on a schedule, what reacts to events. Mark each as critical or best-effort.
2. **Choose the mechanism** (`references/queue-options-and-design.md`): reuse what the stack already
   offers (database-backed queue, framework queue, managed queue, workflow engine) before adding new
   infrastructure; pick through `stack-selector` only if needed.
3. **Define the job contract**: job id, type, schema version, tenant id, actor id (if any), minimal
   references (ids, not blobs), idempotency key, created-at, attempt count.
4. **Make it idempotent**: dedupe key, upsert instead of insert, state checks ("already sent?"),
   external calls with idempotency keys; test by running twice.
5. **Retries**: exponential backoff with jitter, max attempts, classify errors (retry vs fail fast), dead-letter queue
   with alert and a replay command.
6. **Fairness and limits**: per-tenant concurrency and rate caps so one tenant cannot starve others; separate
   queues by priority and by slow vs fast work; timeouts everywhere.
7. **Reliability of emission**: use a transactional outbox when a database change must reliably produce a
   job or event (`data-architect`).
8. **Scheduled jobs**: single-run guarantee (lock or leader), explicit time zone, catch-up policy for missed
   runs, visible last-run status.
9. **Long jobs**: checkpoints, resumable, progress reporting to the user, cancel support.
10. **Observe**: metrics, alerts, per-tenant visibility, runbook (`references/reliability-and-ops.md`).

## Questions for the user (with defaults)
- "If a task fails, should the customer be told, or should we quietly retry?" Default: retry quietly up to N
  times, then show a clear failure with a retry button for customer-visible work.
- "Does anything have to happen at an exact time (reports, trial expiry)?" Default: within a few minutes is fine.
- "Is it OK if something is processed twice or late?" Default: no duplicates for money and email; late is fine.
- "Do big customers get priority?" Default: fair sharing first; priority lanes only as a paid feature.

## Done when
- Every job type has a contract, idempotency strategy, retry policy and owner.
- Running a job twice, or killing a worker mid-job, leaves correct data.
- A failing job reaches the dead-letter queue, alerts, and can be replayed after the fix.
- A noisy tenant does not delay others (tested).
- Queue depth, oldest-job age, failure rate and duration are visible per job type.

## Load more
- `references/queue-options-and-design.md`: mechanism comparison, job contract, scheduling, workflows vs jobs, outbox, code for three stacks.
- `references/reliability-and-ops.md`: retries, DLQ, fairness, shutdown, observability, runbooks, capacity planning.
- `references/tests-and-pitfalls.md`: test list (idempotency, tenant context, crash recovery) and common failure modes.
- Related: `integrations-webhooks`, `notifications`, `file-storage`, `observability`, `ai-features`.
