---
name: onboarding-flows
description: Build signup-to-value onboarding for a SaaS - activation event, tenant creation, trials, invites, setup checklist, sample data, lifecycle messages, empty states and activation tracking. Use when designing first-run experience, trials, invites, or fixing sign-up drop-off.
---
# Onboarding flows

The goal is not "finish setup"; it is **the first moment of real value**, reached by the fewest steps. Everything
else waits until after value.

## Procedure
1. **Define the activation event** with the user: the first action that proves the product worked for
   them ("sent first invoice", "connected data and saw a report"). It becomes the tracked headline metric
   (`product-analytics`). Write it in `docs/` with the numbers target (`references/activation-and-journey.md`).
2. **Map the shortest path**: sign up -> create or join a workspace -> one guided action -> value. Defer profile,
   billing, integrations, teammates and preferences. Count the fields and clicks; justify each.
3. **Segment the entry**: new owner, invited teammate, returning user, enterprise/SSO user, agency/consultant
   setting up for a client. Each gets the right first screen; invitees never create a stray tenant.
4. **Tenant creation is one transaction**: tenant, owner membership, default settings, plan or trial, sample
   data flag; idempotent on retry (`tenancy-architect`, `references/tenant-and-trial-mechanics.md`).
5. **Trial rules**: length, card or no card, what is limited, what happens at expiry, reminders through
   `notifications`, extension policy, conversion path (`billing-subscriptions`). Record as a product decision.
6. **Invites**: offered at the moment teammates add value, single-use signed links, role chosen by the inviter,
   lands in the right tenant (`auth-identity`).
7. **Sample data**: clearly marked, removable in one click, never counted in analytics or billing.
8. **Setup checklist**: 3-6 steps, server-side state, progress bar, dismissible, resumable, each item
   deep-links to the exact screen; hide when done.
9. **Guidance in the product**: empty states with one primary action, short tours only for non-obvious
   steps, contextual tips; never block with a long tour (`ui-design-system`).
10. **Lifecycle messages**: welcome, nudge at stall points, trial ending, activation congratulation, win-back;
    capped and preference-aware (`references/tenant-and-trial-mechanics.md`).
11. **Instrument and review**: funnel events per step, time to value, drop-off, cohort retention; review weekly and
    run experiments one at a time (`references/measurement-and-experiments.md`).

## Questions for the user (with defaults)
- "What is the first thing a new customer must achieve to say 'this works'?" Default: propose one from the
  PRD and confirm it.
- "Free trial, free plan, demo, or paid from day one? With or without a card?" Default: 14-day trial, no card.
- "Who signs up first: the decision maker, or a teammate who then invites others?" Default: a single person who
  invites later.
- "Should new accounts start with sample data?" Default: yes, one-click removable.

## Done when
- A brand-new user reaches the activation event without help in the target time, tested in a real browser
  at small and large widths.
- Retrying any step (refresh, back button, double click, failed network) never creates duplicate tenants or breaks state.
- Invited users land in the inviting tenant; owners and members see different first screens.
- Trial start, reminders, expiry and conversion paths work with fake time.
- Every step emits an analytics event; sample data is excluded from metrics.

## Load more
- `references/activation-and-journey.md`: activation definition, journey map, segmentation, step budget, copy and UX patterns, empty states.
- `references/tenant-and-trial-mechanics.md`: transactional signup, idempotency, invites, trials and expiry, lifecycle email plan, code for three stacks.
- `references/measurement-and-experiments.md`: funnel events, metrics, experiment rules, tests, pitfalls.
- Related: `auth-identity`, `notifications`, `billing-subscriptions`, `product-analytics`, `ui-design-system`, `feature-flags`.
