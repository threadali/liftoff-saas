---
name: performance-scaling
description: Measure and improve performance and scalability - budgets, profiling, query/index tuning, caching, load tests, noisy-neighbour controls and capacity planning. Use when something is slow, before launch, or when planning for growth.
---
# Performance & scaling

1. Set budgets from the PRD (p95 latency per key endpoint, page load, job latency) and record them.
2. Measure before changing: baseline in `benchmarks/` (scaffold module). Never optimize on a guess.
3. Usual order of wins: fix N+1 and missing indexes (check query plans) → reduce payloads →
   cache with tenant-scoped keys and explicit invalidation → move work to jobs → scale out.
4. Load test realistic tenant mixes (one huge tenant + many small) — watch for noisy neighbours;
   add per-tenant limits/quotas.
5. Data growth: partitioning/archival plans before tables get huge; retention policies.
6. Only add infrastructure (new store, CDN, read replicas) with a measured need; record an ADR.
7. Report: before/after numbers from the same benchmark, environment and dataset.
