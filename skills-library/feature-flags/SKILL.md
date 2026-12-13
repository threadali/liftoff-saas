---
name: feature-flags
description: Add feature flags for gradual rollout, per-tenant beta access, ops kill switches and experiments, with evaluation rules, a registry and cleanup. Use when shipping risky changes, betas, A/B tests or plan-gated features, or when old flags are piling up.
---
# Feature flags

A flag is a temporary switch (or a deliberate safety valve), not a permissions system.

## Procedure
1. **Classify the flag** - release (temporary), ops kill switch (long-lived), experiment
   (temporary, measured), or entitlement (belongs to `access-control` and billing, NOT here).
   Decision point: if the answer depends on what the customer paid for, it is an entitlement.
2. **Choose the mechanism** - `references/mechanisms-compared.md`: config file, database table,
   or hosted/self-hosted flag service. Default for a new product: a small database table plus
   a typed helper; move to a service when you need percentage rollouts across many apps or
   non-developers toggling.
3. **Define evaluation** - server-side, with context (tenant, user, plan, environment).
   Clients receive evaluated results only. Safe default if the flag store is down: the old
   behaviour (kill switches default to "feature off" unless stated). See `references/evaluation-and-rollout.md`.
4. **Plan the rollout** - internal -> beta tenants -> small percentage -> all, with the metric
   that decides go/no-go and the rollback step. Write it to `feature-management/rollout-plans/`.
5. **Register** - one row in `feature-management/feature-flags.md`: name, kind, owner, created,
   default, targeting, expected removal date, link to the spec.
6. **Build both paths** - keep the flag check at one place near the entry point, not scattered.
   Test with the flag on and off.
7. **Clean up** - remove release flags within the agreed window (default 30 days after 100 percent);
   delete code paths, tests and registry row in one commit. See `references/lifecycle-and-cleanup.md`.

## Questions to ask the user (max 3 if you must stop)
- Who should see the feature first - staff, a few friendly customers, or a percentage? (default: staff then 3 beta tenants)
- Who decides to turn it on for everyone? (changes the owner field; default: the product owner)
- Do you need A/B experiments now? (changes tooling; default: no, release flags only)

## Done when
- Flag has kind, owner, default, removal date and a rollout plan in the registry.
- Evaluated on the server with tenant context; the client never decides.
- Tests cover on, off, flag-store-down, and tenant targeting (a tenant not targeted never sees it).
- Flag changes are audit-logged (who, when, old, new).
- A removal task exists in the backlog with a date.

## Load more
- `references/mechanisms-compared.md` - config vs table vs service, trade-offs, stack examples.
- `references/evaluation-and-rollout.md` - context, hashing for percentages, targeting order, kill switches, experiments, test checklist.
- `references/lifecycle-and-cleanup.md` - registry, naming, stale flag detection, debt controls, pitfalls.

Related: `admin-console` (staff control of tenant overrides), `product-analytics` (measuring experiments), `regression-guard`.
