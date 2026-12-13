---
name: background-jobs
description: Design queues, workers, scheduled jobs and event processing that are idempotent, retry-safe, tenant-aware and observable. Use for emails, imports, exports, webhooks, AI processing, reports or anything slow or async.
---
# Background jobs

- Choose queue/scheduler technology via `stack-selector` only if the existing stack can't do it.
- Every job payload: job id, tenant id, actor id (if any), minimal references (ids, not big blobs),
  schema version.
- Worker re-establishes tenant context from the payload before touching data.
- Idempotent: safe to run twice (dedupe key, upserts, state checks).
- Retries with exponential backoff + jitter; max attempts; dead-letter queue with alerting and a
  replay command.
- Timeouts; long jobs checkpoint and resume.
- Fairness: per-tenant concurrency limits so one tenant can't starve others.
- Use a transactional outbox when a DB change must reliably emit an event.
- Scheduled jobs: single-run guarantee (locks), timezone explicit, visible last-run status.
- Metrics: queue depth, age of oldest job, failure rate, duration — per job type.
