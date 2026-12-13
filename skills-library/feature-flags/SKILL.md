---
name: feature-flags
description: Add feature flags for gradual rollout, per-tenant beta access, kill switches and experiments, with cleanup. Use when shipping risky changes, betas, A/B tests or plan-gated features.
---
# Feature flags

- Kinds: release (temporary), ops kill switch (long-lived), experiment (temporary, measured),
  permission/entitlement (belongs to access-control, not flags).
- Evaluate server-side with context (tenant, user, plan, env); client gets the evaluated result only.
- Default to the safe/old behaviour if the flag service is unavailable.
- Targeting: internal → beta tenants → % rollout → all. Record rollout plan for risky features.
- Registry: `feature-management/feature-flags.md` (scaffold module) — name, owner, kind, created,
  expected removal date.
- Cleanup: release flags removed within the agreed window; stale flags reported monthly.
- Tool choice (home-grown table vs service): `stack-selector`.
