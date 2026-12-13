# Metrics, SLOs and alerts

## What to measure
| Layer | Measures |
|---|---|
| Edge/API | requests per second, error rate (5xx and failed auth separately), latency p50/p95/p99 per route |
| Jobs | queue depth, oldest job age, failures, retries, duration |
| Data | connection pool use, slow queries, replication lag, disk, backup age |
| Dependencies | outside API error rate and latency (payments, email, AI providers) |
| Business | signups, activation, payments failed, webhook failures, trial to paid |
| Cost | AI tokens per tenant, storage per tenant, email sent |

## Cardinality warning
Metric labels multiply storage. Safe labels: route (templated, e.g. `/items/:id`), method, status
class, release. Unsafe: raw URL, user id, email, request id. Tenant id is unsafe when you have
thousands of tenants; instead keep a periodic top-N per-tenant report from logs or the database,
and label by plan tier.

## Decision guide: pull vs push, hosted vs self-hosted
| Option | Pros | Cons |
|---|---|---|
| Open standard instrumentation (vendor-neutral SDK) plus any backend | switch vendors freely | a little setup |
| Vendor agent | fastest start | lock-in, per-host pricing surprises |
| Platform built-ins | free, basic | limited custom metrics |
Recommendation: instrument with a vendor-neutral standard; choose the backend by cost at your
expected volume (verify live, as of 2026-12-13).

## SLO basics
- SLI: a ratio, e.g. good requests / valid requests. SLO: target, e.g. 99.9% over 30 days.
- Error budget = 1 - SLO. 99.9% over 30 days is about 43 minutes of full outage.
- Burn-rate alerts: page when the budget burns fast (e.g. 2% in 1 hour); ticket when it burns slowly.
- Start with: API availability, API latency (p95 under the PRD budget), job freshness (oldest job
  age under N minutes), checkout success.
- Publish SLO results monthly in the status report (`release-docs`); if the budget is spent,
  freeze risky features until it recovers.

## Alert design
1. Alert on symptoms (users feel it), not causes (CPU high), unless the cause predicts an outage soon
   (disk 90%, certificate expiring in 14 days, backup older than 26 hours).
2. Every alert has: severity, owner, what it means in one sentence, first three checks, runbook link.
3. Two levels: page (act now, any hour) and ticket (act in work hours). No third "FYI" channel.
4. Alert on absence: no events from the webhook receiver in an hour; no heartbeat from the scheduler.
5. Review weekly: delete alerts nobody acted on.

## Example A: Prometheus-style rule (illustrative)
```yaml
- alert: HighErrorRate
  expr: sum(rate(http_requests_total{status=~"5.."}[5m])) / sum(rate(http_requests_total[5m])) > 0.02
  for: 10m
  annotations: { runbook: "ops/runbooks/high-error-rate.md" }
```
## Example B: hosted tool
Create a monitor on error rate over 10 minutes, grouped by release; route to the on-call contact;
paste the runbook URL into the message.
## Example C: serverless/managed
Use the platform's metrics for invocations, errors, duration and throttles; add a synthetic check
that signs in and loads the dashboard every few minutes from outside.

## Dashboards
- One service overview: traffic, errors, latency, saturation, release markers.
- One business view: signups, activation, failed payments.
- Show the data source and time range on each panel; never display a number you cannot recompute.

## Pitfalls
- Averages hide pain; use percentiles.
- Alerts on a single data point flap; use a duration window.
- Health endpoint that always returns 200.
- No release marker, so spikes cannot be tied to deploys.
- Alerts to a personal inbox of someone on holiday.

## Test checklist
- [ ] Inject errors in staging: error-rate alert fires within the expected window and links the runbook.
- [ ] Stop the worker: queue-age alert fires.
- [ ] Kill the database: readiness fails, uptime check goes red, page is sent.
- [ ] Metrics contain no tenant ids or personal data in labels.
- [ ] A load spike from tenant A is visible in the top-N tenant report but not as a metric label.
- [ ] Backup-age and certificate-expiry alerts tested by faking the date or threshold.
