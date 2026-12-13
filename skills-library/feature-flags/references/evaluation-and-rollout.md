# Evaluation and rollout

Read at steps 3-4.

## Evaluation context
Inputs: environment, tenant id, user id (pseudonymous), plan name (only if a rule needs it), role,
region, app version. All come from the verified server session, never from request parameters.

## Rule order (first match wins) - example
1. Kill switch off? -> return off.
2. Explicit tenant override (on/off, not expired)? -> use it.
3. Staff or internal tenant list? -> on.
4. Beta cohort membership? -> on.
5. Percentage rollout: stable hash of (flag key + tenant id) modulo 100 below the percent -> on.
6. Default value.
Hash by tenant, not by user, for B2B features so everyone in one company sees the same thing.
Use the same hash function in all services. Illustrative: `bucket = hash(flagKey + ":" + tenantId) % 100`.
Changing the key or hash reshuffles everyone; do not rename live flags.

## Rollout stages (example plan)
| Stage | Audience | Hold | Go if | Roll back if |
|---|---|---|---|---|
| 0 | Developers in staging | 1 day | Tests pass both flag states | Any failure |
| 1 | Internal tenant | 2-3 days | No new errors | Error rate up vs baseline |
| 2 | 3-5 friendly tenants | 1 week | Positive feedback, no support spike | Data issue, complaints |
| 3 | 10 percent | 3 days | Metrics within bounds | Latency or errors beyond threshold |
| 4 | 50, then 100 percent | 2 days each | Same | Same |
Write thresholds before starting (error rate, p95 latency, task completion). Name the person who rolls back and how: flip the flag, not a deploy.

## Kill switches
- Long-lived, defaults to the safe state, documented in a runbook (`ops/runbooks/`).
- Cover risky integrations (payments retry, AI provider, email sending, heavy exports).
- Test them: a game-day check that flipping the switch actually stops the behaviour within a known time.
- Alert when a kill switch is engaged; it is an incident signal.

## Experiments
- One hypothesis, one primary metric, a minimum sample, a stop date, written before starting.
- Assign by tenant (B2B) and keep assignment sticky.
- Record exposure events server-side (`product-analytics`); analyse only tenants actually exposed.
- Do not peek and stop early on a good-looking number; decide the rule in advance.
- Small B2B populations usually cannot reach significance; prefer staged rollouts and qualitative feedback.
- Experiment flags never change billing, security or data retention behaviour.

## Combining flags
Avoid dependent flags. If feature B needs A, make B's check include A's state in one place, and document in the registry. Fewer than a handful of flags should touch the same screen at once.

## Example snippets (illustrative)
Pseudocode, any language:
```
function evaluate(flag, ctx):
    if store_unavailable: return flag.safe_default
    if flag.kill_switch_off: return false
    t = flag.targets.get(ctx.tenant_id)
    if t and not expired(t): return t.value
    if ctx.tenant_id in flag.beta: return true
    return bucket(flag.key, ctx.tenant_id) < flag.percent
```

## Test checklist
- [ ] Flag off: old behaviour exactly preserved (regression snapshot).
- [ ] Flag on: new behaviour, including error and empty states.
- [ ] Store unavailable: safe default, no crash, warning logged.
- [ ] Tenant A targeted, tenant B not: B never sees the feature in UI, API, exports, emails, jobs.
- [ ] Tenant cannot enable a flag by sending a header, query string or body field.
- [ ] Cached snapshot is keyed by environment; staging overrides never leak to production.
- [ ] Percentage rollout is stable: same tenant gets same result across requests and instances.
- [ ] Expired override stops applying.
- [ ] Background jobs evaluate with the tenant context of the job.
- [ ] Flag change appears in audit with actor.

## Pitfalls
- Evaluating the flag in the client only; API remains open.
- Randomising per request so users flicker between versions.
- Rolling out and deploying at the same time, hiding the cause of problems.
- Long-lived "temporary" flags with no owner.
- Forgetting emails, exports and webhooks, which also expose the feature.
