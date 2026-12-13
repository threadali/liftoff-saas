---
name: onboarding-flows
description: Build signup-to-value onboarding for a SaaS - tenant creation, trial, invites, setup checklist, sample data and activation tracking. Use when designing first-run experience, trials or activation.
---
# Onboarding flows

1. Define the **activation event** (the first moment of real value) with the user; it becomes a
   tracked metric.
2. Shortest path: sign up → create/join workspace → one guided action to activation. Defer
   everything else (profile, billing, integrations) until after value.
3. Tenant creation is transactional: tenant, owner membership, default settings, plan/trial in one
   unit; idempotent on retry.
4. Trial rules: length, what happens at expiry, reminders (via notifications), no card vs card upfront
   — record as a product decision.
5. Invites: from the setup checklist; teammates land in the right tenant.
6. Sample data clearly marked and removable in one click; never mixed with real data in analytics.
7. Checklist with progress; dismissible; server-side state.
8. Instrument each step (product-analytics) to find drop-off.
