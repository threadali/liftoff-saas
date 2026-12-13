---
name: observability
description: Add logging, metrics, tracing, error tracking, uptime checks, alerts, SLOs, audit logs and runbooks - tenant-aware and privacy-safe. Use when preparing for production, debugging incidents, adding monitoring, or when users report problems you cannot see.
---
# Observability

Goal: when something breaks, answer "what, for whom, since when, why" in minutes, without
exposing personal data or mixing tenants.

## Procedure
1. Read `project.yml` (stack, hosting) and the PRD's availability and latency targets.
2. **Ask (default first):**
   - What would a customer notice first when we are down? (default: sign-in fails, pages error,
     payments fail, jobs stall)
   - Who gets woken up, and when? (default: one named person by email/chat in work hours until paying customers exist)
   - How long may logs keep personal data? (default: 30 days, pseudonymous ids only)
   - Do enterprise customers need to see their own audit trail? (default: yes for admin actions)
3. **Logs:** structured JSON, one event per line, with request id, tenant id, pseudonymous user id,
   route, status, latency, release version. Redact secrets and personal data at the logger, not by
   hand. See `references/logging-and-privacy.md`.
4. **Errors:** error tracker with release and tenant tags, sampling and scrubbing configured; source
   maps private.
5. **Metrics:** RED per endpoint (rate, errors, duration), queue depth and age, database pool and
   slow queries, business counters (signups, activations, failed payments). Keep tenant id out of
   metric labels when tenants are many (high cardinality); use logs or a top-N report for per-tenant
   views. See `references/metrics-slos-alerts.md`.
6. **Tracing** across API, jobs and outside calls for the slow paths; propagate the request id.
7. **Health:** liveness and readiness endpoints; external uptime checks on the public sign-in page
   and API health from outside your network.
8. **SLOs and alerts:** pick 2-4 SLOs (e.g. 99.9% of API calls succeed; p95 under budget). Alert on
   what users feel, with a runbook link in every alert. Page only for urgent, actionable issues.
9. **Audit log** (a product feature, not debug logs): who did what to which resource in which tenant;
   append-only; exportable by tenant admins when the PRD says so. See `references/audit-and-runbooks.md`.
10. **Runbooks** in `ops/runbooks/` (scaffold `ops`): symptom, checks, fix, escalate, who. Add a
    status page and an incident template (`references/audit-and-runbooks.md`).
11. Tooling via `stack-selector`: research current options and cost at your volume (verify live,
    as of 2026-12-13). Prefer open standards so you can switch vendors.

## Done when
- Trigger a test error in staging: it appears in the tracker with release, tenant tag and no personal data.
- Take the database down in staging: readiness fails, an alert fires, the runbook link works.
- One request can be followed from log line to trace to job by its request id.
- Search the last day of logs for emails, tokens, card numbers: none found.
- Every alert has an owner and a runbook; a noisy alert was removed or tuned.
- Audit log shows an admin action for tenant A and tenant B's admin cannot read it.

## Load more
- `references/logging-and-privacy.md` - log schema, redaction, retention, per-stack examples, pitfalls.
- `references/metrics-slos-alerts.md` - what to measure, SLO math, alert design, cardinality, dashboards.
- `references/audit-and-runbooks.md` - audit log design, runbooks, incident process, status page, test checklist.
