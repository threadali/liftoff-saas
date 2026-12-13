---
name: performance-scaling
description: Measure and improve performance and scalability - budgets, profiling, query and index tuning, caching, payload and frontend weight, background work, load tests, noisy-neighbour controls, cost and capacity planning. Use when something is slow, before launch, when a big customer is coming, or when planning for growth.
---
# Performance and scaling

Goal: fast enough for the people who pay, provably, without building infrastructure nobody needs yet.

## Ask first (plain words, recommended default)
1. "What feels slow, to whom, and when?" Default: start with the 3 most used screens and the slowest API call.
2. "How many customers and how much data in 12 months, honestly?" Default: 10x today's numbers; write it down as Unknown if no one knows.
3. "What is acceptable?" Default: page usable in under 2.5 seconds on a mid-range phone and p95 API under 500 ms; heavy reports run in the background.
4. "Any single huge customer expected?" Default: assume one tenant 100x the median and test it.
5. "Monthly hosting budget ceiling?" Default: unknown; record cost per tenant next to every plan.

## Procedure
1. **Budgets.** From the PRD set p95 latency per key endpoint, page weight and load metrics, job
   latency, error rate and cost per tenant. Record in `benchmarks/` (scaffold the module).
2. **Baseline before touching anything**: same scenario, environment and dataset each time; keep
   raw numbers. No baseline means no optimization. See `references/measurement-and-load-testing.md`.
3. **Find the bottleneck** with the evidence ladder: user-visible timing, then server traces or
   profile, then query plans, then resource graphs. Fix the biggest measured cost only.
4. **Usual order of wins** (stop when the budget is met): missing indexes and N+1 queries, then
   payload and over-fetching, then caching with tenant-scoped keys and explicit invalidation, then
   moving work to background jobs, then frontend weight, then scale out, then new infrastructure.
   Details and examples: `references/optimization-patterns.md`.
5. **Tenant fairness.** Per-tenant rate limits, quotas, job queues with fair scheduling and
   connection limits so one tenant cannot starve others. Test one huge tenant beside many small ones.
6. **Data growth.** Retention, archival and partitioning plans before tables are huge; pagination
   by cursor; bounded exports; large imports as jobs.
7. **Load test** realistic mixes before launch and before big events; find the first thing that
   breaks and what the system does when overloaded (shed load, queue, degrade, never corrupt data).
8. **Capacity and cost.** Estimate headroom, cost per tenant and the next scaling step with its
   trigger metric; verify cloud prices live (as of 2026-12-13, official pricing pages).
9. **New infrastructure** (cache server, replicas, CDN, search engine, queue) only for a measured
   need; write an ADR (`templates/docs/adr.md`) with the alternative of doing nothing.
10. **Guard it.** Add a budget check or benchmark to nightly CI and alerts on p95 (see `observability`).

## Done when
- Budgets, baseline and after numbers are recorded from the same benchmark, environment and data.
- The change is proven to help (before and after) and no tests regressed; cross-tenant tests still green.
- One-huge-tenant test result is recorded, with per-tenant limits in place.
- Caches are keyed by tenant and invalidated on writes (test shows no stale or foreign data).
- The next scaling trigger and its metric are written down.

## Load more
- `references/measurement-and-load-testing.md` - budgets, benchmark design, profiling steps, load test design. Read at steps 1, 2, 7.
- `references/optimization-patterns.md` - database, caching, payload, frontend, jobs; examples in three stacks. Read at step 4.
- `references/scaling-decisions-and-pitfalls.md` - scale up vs out, tenancy-aware scaling, cost, pitfalls, test checklist. Read at steps 5, 6, 8, 9.
