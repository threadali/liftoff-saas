# Measurement and load testing

## 1. Budgets (examples to adapt, not standards)
| Item | Starting budget | Notes |
|---|---|---|
| p95 API latency, read | 300 ms | Per endpoint class; measure at the server and at the client |
| p95 API latency, write | 500 ms | Excludes background work started by the call |
| Page load: largest content visible | under 2.5 s | On a mid-range phone and normal mobile network; verify current web-vitals thresholds live (as of 2026-12-13) |
| Interaction delay | under 200 ms | Measure on real devices |
| Job latency: queued to done | by job class, for example under 1 min for email | Alert on queue age |
| Error rate | under 0.5 percent of requests | Excluding client errors |
| Cost per active tenant | decide with the owner | Compare with price per plan |
Write budgets in `benchmarks/` with the date and who agreed.

## 2. Percentiles, not averages
Average hides the slow tail. Record p50, p95, p99 and the count. One slow path used by every page matters more than a very slow rare one.

## 3. Baseline recipe
1. Fix the scenario (steps, data size, number of tenants, user mix).
2. Fix the environment (hardware class, config, cache warm or cold, network location). Note them in the report.
3. Run at least 3 times; keep the median and the spread. Discard the first warm-up run if caches matter, but also record a cold run.
4. Save raw output to `benchmarks/baseline/` with the commit id and date.
5. After a change run the same recipe and compare. A difference inside the spread is not a result.

## 4. Profiling ladder
| Level | Tool category | Question answered |
|---|---|---|
| Browser | Performance panel, field data | Is it network, server wait, scripting, or rendering? |
| Server request | Tracing, timing middleware | Which span is slow: database, external call, serialization, templates? |
| Code | Sampling profiler for the language | Which functions burn CPU or allocate? |
| Database | Query log, slow query log, `EXPLAIN` or the engine's plan tool | Scans, sorts, joins, locks |
| System | CPU, memory, I/O, connection pool graphs | Is the box saturated, or waiting? |
Tool names depend on the stack; verify live and prefer what the framework community uses.

## 5. Load test design
Types: smoke (does it work under 1 user), load (expected peak), stress (find the breaking point), soak (hours, for leaks), spike (sudden burst).
Ingredients:
- Realistic mix: for example 70 percent reads, 20 percent writes, 10 percent heavy reports or exports.
- Realistic tenants: one huge, several medium, many small; data seeded by script with plausible sizes (never copied production data).
- Think time and ramp-up; open model (arrival rate) is closer to the real world than a fixed number of users.
- Authentication through real login or token minting, not a bypass, so session and permission code is exercised.
- Test target: a production-like environment, not a laptop and not production without approval.
- Watch: latency percentiles, error rate, saturation (CPU, memory, connections, queue age), database locks, cost.

### Example script shape (language-neutral)
```
scenario "browse and create":
  ramp users 0 -> 200 over 5 min, hold 10 min
  each: login(tenant=pick_weighted()) -> list projects -> open project -> create task
thresholds: p95(list) < 300ms, errors < 0.5%
```
Write it in the load tool the team chose (verify live); store scripts in `benchmarks/scripts/`.

## 6. Reading results
- Find the first resource that saturates; that is the bottleneck, not the last thing that failed.
- Latency rising while CPU is low often means waiting on a lock, a pool or an external call.
- Throughput flat while load rises means a queue is forming; check connection pools and workers.
- Compare per-tenant latency: if the small tenants slow down when the huge one runs, you have a noisy neighbour.

## 7. Reporting
Scenario, environment, dataset, commit id, numbers (p50, p95, p99, errors, throughput), bottleneck found, change made, numbers after, next step. Mark anything not measured as Unknown.

## 8. Real-user monitoring
Send timing from real browsers (page timings, interaction delays) with tenant tag and app version; sample if volume is high; respect consent rules (see `product-analytics`).
Synthetic checks from outside run the key journey every few minutes to catch regressions between releases.

## 9. Environment parity checklist
- [ ] Same engine and major version as production; similar instance class, or scale numbers by a stated factor.
- [ ] Data volume within a factor of 2 to 10 of expected; indexes and statistics updated.
- [ ] Same caching, compression and network hops (balancer, proxy) as production.
- [ ] No other load running on the test box; background jobs and schedules in their normal state.
- [ ] Third-party calls faked with realistic latency, not instant.

## 10. Common measurement mistakes
Measuring on a warm laptop, comparing runs on different days with different data, timing only the happy path, forgetting the client side, and trusting a single run. Always state sample size and spread.

## 11. Alerts from the same numbers
Turn budgets into alerts: p95 above budget for 10 minutes, error rate above threshold, queue age above bound. Link each alert to a runbook entry (see `observability`).
