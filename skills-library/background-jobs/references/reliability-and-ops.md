# Reliability and operations for jobs

## Retry policy
| Error kind | Action |
|---|---|
| Network timeout, 5xx, rate limit | Retry with exponential backoff and jitter (for example 10s, 30s, 2m, 10m, 1h) |
| 4xx from a provider (bad input) | Fail fast, no retry; record reason |
| Tenant suspended or deleted | Cancel the job quietly and record it |
| Deadlock / serialisation failure | Short retry |
| Poison payload (cannot parse) | Straight to the dead-letter queue |
Max attempts per job type; total retry window documented; retries must respect the provider's `Retry-After`.

## Dead-letter queue (DLQ)
Failed-after-max jobs move to a DLQ table or queue with error, stack summary, payload reference,
tenant id and attempts. Alert on any growth. Provide a replay command (`jobs:replay --type X --tenant Y
--since Z`) and a discard command. Support staff see a per-tenant list in the admin console (read-only
for payload details; no secrets inside payloads in the first place).

## Timeouts and cancellation
Every job has a hard timeout shorter than the queue's visibility timeout, so a stuck job is not
processed twice in parallel. Long jobs extend the lease with heartbeats and check a cancel flag between steps.
Graceful shutdown: on deploy signal stop taking new jobs, finish or re-queue the running one, exit within the grace period.

## Fairness
- Per-tenant concurrency limit (for example max 3 running jobs per tenant per queue).
- Per-tenant rate limit for external calls (email, AI, third-party APIs).
- Round-robin or weighted fair dequeue across tenants; large imports run in a low-priority lane.
- Separate queues: `critical` (auth emails, billing), `default`, `bulk` (imports, exports, reindex),
  each with its own workers so a flood of bulk work cannot block critical work.
- Tenant-level circuit breaker: if a tenant's integration keeps failing, pause its jobs and notify the owner.

## Visibility for users
Anything the user waits for shows progress: queued, running (x of y), done with a link, failed with a
plain reason and a retry button. Store job status in a tenant-scoped table, not only in the broker.

## Metrics and alerts
| Metric | Alert when |
|---|---|
| Queue depth per queue | grows beyond N for M minutes |
| Age of oldest job | exceeds the queue's promise (for example critical > 2 min) |
| Failure rate per job type | above baseline |
| DLQ size | > 0 for critical types |
| Run duration p95 | drifts upward |
| Scheduler heartbeat | no run recorded when expected |
| Per-tenant usage | one tenant above a share threshold |
Tag metrics with job type and queue; tenant id in logs and sampled metrics (watch label cardinality).

## Logging
Structured log per job: job id, type, tenant id, attempt, duration, outcome. No payload secrets or
personal data. Correlate with the originating request id.

## Capacity planning
Estimate arrival rate x average duration = workers needed; add headroom for retries and spikes; test a
burst (for example a tenant importing 100k rows) and verify the other queues keep their latency.

## Runbook (write before launch)
1. Queue growing: check worker count, errors, a stuck lock, a poison job; scale or pause the offender.
2. DLQ alert: inspect, fix cause, replay, confirm.
3. Scheduler silent: check lock table, leader, time zone; run the job manually with a dry-run flag.
4. Duplicate side effects: find the idempotency gap, add the key, write the regression test.
5. Deploy changed a job schema: confirm old-version jobs still process (schema_version handling).

## Security
Payloads in the queue may be readable by anyone with broker access: no secrets, no raw personal data;
use references. Encrypt broker connections; restrict who can enqueue; authenticate producers; treat job
input as untrusted if it originates from user data (validate again in the worker).

## Cost control
AI and email jobs bill per call: budget per tenant tied to entitlements, cached results, a kill switch,
and spend alerts (`ai-features`, `billing-subscriptions`).
