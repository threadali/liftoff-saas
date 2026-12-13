# Scaling decisions, pitfalls and tests

## 1. Scale up vs out
| Option | What it is | Good when | Trade-off |
|---|---|---|---|
| Scale up | Bigger machine or plan | CPU or memory bound, simple apps, early stage | Ceiling and price jump; single point of failure |
| Scale out (stateless app) | More app instances behind a balancer | Request handling is the limit | Needs stateless sessions and shared cache; deploy complexity |
| Read replicas | Copies for reads | Read-heavy, reports | Replica lag; routing logic; stale reads after writes |
| Caching layer | Shared cache | Repeated computations | Invalidation bugs, new component to run |
| Queue and workers | Move work off the request | Spiky or slow work | Delivery, idempotency, monitoring |
| Partitioning / sharding | Split data | Huge tables, strict isolation needs | Big complexity; plan only with measured need |
| Per-tenant isolation (dedicated database or worker pool) | Separate resources for big customers | Noisy neighbour, contracts | Operational cost; see `tenancy-architect` |
| CDN and edge | Serve static and cacheable content near users | Global audiences, heavy static assets | Cache invalidation, personalised content care |
Recommended default: scale up once, make the app stateless, add a queue, add a cache for a measured hotspot, replicas only after that.

## 2. Tenancy-aware scaling
- Fair scheduling: per-tenant queues or concurrency caps so one import does not delay everyone.
- Quotas tied to entitlements (requests, storage, seats, AI usage), enforced where usage happens.
- Rate limits per tenant with burst allowances; clear 429 messages.
- Hot tenant plan: ability to move one tenant to a dedicated pool without code changes; decide the trigger (for example sustained share of load).
- Data layout: tenant id leads indexes; large tenants may need partial indexes or partitions; backups and restores per tenant if promised.
- Metrics per tenant for the top offenders (see `observability`).

## 3. Cost
- Track cost per tenant and per feature (compute, storage, egress, third-party calls, AI tokens).
- Compare with plan price; flag tenants that cost more than they pay.
- Verify provider pricing live, as of 2026-12-13, from official pages; do not copy numbers from memory.
- Autoscaling needs a ceiling and an alert, or a bug becomes a bill.

## 4. Capacity plan (one page)
Current peak and headroom, growth assumption, the first limit expected to hit (database connections, CPU, storage, queue), metric and threshold that triggers action, planned response, who decides. Review quarterly.

## 5. Degradation plan
Decide in advance what happens under overload: reject new heavy jobs, pause exports, serve cached data, disable non-essential features by flag (`feature-flags`), keep login and core flows alive. Test it.

## 6. Pitfalls
1. Optimizing without a baseline, or measuring on an unlike environment.
2. Adding a cache before fixing the query.
3. Cache keys without the tenant: data leaks across tenants and customers see each other's data.
4. Relying on averages.
5. Counting queries only in production-like data volumes; the plan changes with size.
6. Missing index on the tenant column; the database scans all tenants.
7. Unbounded list, export or import endpoints.
8. Synchronous third-party calls in the request path.
9. Retry storms: all clients retry at once; use backoff and jitter.
10. Cron jobs aligned at the same minute for all tenants.
11. Connection pool exhaustion mistaken for slow queries.
12. Autoscaling that scales the app but not the database.
13. Premature microservices or sharding.
14. Load testing only the happy path and only small tenants.
15. Fixing symptoms with bigger servers and never finding the cause.

## 7. Test checklist
Functional guards
- [ ] Query-count test on key list endpoints (fails above a set number).
- [ ] Pagination test with more than two pages; page size cap enforced.
- [ ] Export and import limits enforced; large ones run as jobs with progress.
Tenant safety
- [ ] Cached value for tenant A is never served to tenant B (alternate requests, same route).
- [ ] Per-tenant rate limit: tenant A hitting the limit does not slow or block tenant B.
- [ ] Queue fairness: a flood of A's jobs does not delay B's job beyond a stated bound.
- [ ] Search and report endpoints return only the caller's tenant under load.
Performance
- [ ] Benchmark ran before and after with the same recipe; numbers recorded.
- [ ] One-huge-tenant test run; results recorded.
- [ ] Soak test of a few hours shows no growing memory or connections.
- [ ] Overload test: system degrades as planned and recovers without manual cleanup.
Operations
- [ ] Alerts exist for p95, error rate, queue age, pool saturation, with a runbook link.
- [ ] Rollback of the performance change is possible (flag or revert).

## 8. Report template
Goal and budget. Baseline (numbers, environment, dataset). Bottleneck evidence. Change. After numbers. Side effects checked (tests, tenant checks). Cost effect. Next trigger. Unknowns.

## 9. Questions for the owner before big spending
1. What is the measured limit hit today, and what number proves it?
2. What does doing nothing cost for the next 3 months?
3. Is a cheaper fix (index, cache, job) still available?
4. What is the rollback if the new component misbehaves?
5. Who will operate it?
