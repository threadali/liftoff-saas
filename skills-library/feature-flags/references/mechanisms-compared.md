# Flag mechanisms compared

Read at step 2. Product names change; verify any service live, as of 2026-12-13, source: the vendor's pricing and docs pages.

## Side by side
| Mechanism | Change speed | Per-tenant targeting | Percent rollout | Audit | Cost to run | Risk |
|---|---|---|---|---|---|---|
| Environment variable / config file | Needs deploy or restart | No | No | Git history | Lowest | Toggle needs an engineer |
| Database table + helper | Instant, no deploy | Yes (tenant id) | Possible with a hash | Own audit table | Low | Query load; cache needed |
| Open standard SDK + self-hosted service | Instant | Yes | Yes | Provided | Medium (you run it) | Another system to secure |
| Hosted flag service | Instant | Yes | Yes | Provided | Subscription | Vendor outage, data sent to vendor, price changes |
| Edge or CDN config | Instant at the edge | Limited | Yes | Varies | Low | Context limited to the request |

## How to choose
- One app, a few flags, engineers toggle: table or config.
- Non-engineers toggle, many flags, experiments with analysis: a service.
- Compliance concern about sending user data to a vendor: send only ids (pseudonymous) or self-host.
- Multi-service system: one source of truth that every service reads, with local cache.
Default: table + helper now; record an ADR with the trigger for moving to a service
("more than 25 active flags" or "non-developers need control" - set your own).

## Minimal table design (illustrative SQL-ish)
```
feature_flags(key PK, kind, description, owner, default_value, enabled_globally,
              rollout_percent, created_at, remove_by, updated_by, updated_at)
feature_flag_targets(flag_key, tenant_id, value, reason, expires_at, created_by)
feature_flag_audit(id, flag_key, actor, change, old, new, at)
```
Keep targets keyed by tenant. Index (flag_key, tenant_id). Do not store personal data.

## Stack examples (labelled illustrative)
Example A (TypeScript): `flags.isEnabled("new-billing-page", { tenantId, userId, plan })` returns a boolean; reads an in-memory snapshot refreshed every 30 s.
Example B (Python): a `@requires_flag("bulk-export")` decorator that takes the tenant from the request context, not from arguments.
Example C (Ruby/Go equivalent): a middleware attaches `request.flags` computed once per request; handlers read from it.
Whatever the stack: evaluate once per request, cache the snapshot, never call the store per check inside loops.

## Client-side evaluation
Send the client a flat object of evaluated booleans for the current user only. Never ship the full rule set or other tenants' targets. Remember the client can be inspected: flags hide UI, they do not secure it; the API enforces too.

## Caching and consistency
- Snapshot with short TTL (seconds to a minute); push invalidation if the store supports it.
- Long-running jobs read the flag at start and keep the value for the job, or re-check at safe points.
- Multi-instance deploys may disagree for a moment; design flags so both states are valid.

## Pitfalls
- Using flags as plan gating: leaks into billing logic and tests.
- Reading flag values from the browser and trusting them in API calls.
- A flag service outage taking the app down; always have a default.
- Flags for database schema changes: use expand/contract migrations (`db-migrations`), the flag only gates behaviour.
- Storing user emails in the flag vendor.

## Checklist
- [ ] Mechanism chosen with ADR and trigger for change.
- [ ] Safe default defined per flag.
- [ ] Targets keyed by tenant with expiry option.
- [ ] Audit of every change.
- [ ] Snapshot caching tested with the store unavailable.
