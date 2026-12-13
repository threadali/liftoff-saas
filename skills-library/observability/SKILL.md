---
name: observability
description: Add logging, metrics, tracing, error tracking, uptime checks, alerts, audit logs and runbooks - tenant-aware and privacy-safe. Use when preparing for production, debugging incidents or adding monitoring.
---
# Observability

- Structured logs (JSON) with request id, tenant id, user id (pseudonymous), route, latency, outcome.
  No secrets, tokens, payment data or unnecessary PII.
- Error tracking with release version and tenant tag; source maps uploaded privately.
- Metrics: RED (rate, errors, duration) per endpoint; queue depth/age; DB pool/slow queries;
  business counters (signups, activations, payments failed). Per-tenant breakdown for top offenders.
- Tracing across API → jobs → external calls for slow paths.
- Health endpoints: liveness (process up) and readiness (deps reachable). Uptime checks from outside.
- Alerts on symptoms users feel (error rate, latency, failed payments, queue age) with a runbook link;
  avoid noisy cause-based alerts.
- **Audit log** (product feature, separate from debug logs): who did what to which resource in which
  tenant, immutable, exportable by tenant admins if the PRD needs it.
- Runbooks in `ops/runbooks/` (scaffold `ops`): symptom → checks → fix → escalate.
Tooling: `stack-selector` (research current options, cost at your volume).
