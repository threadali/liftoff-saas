# Measuring onboarding and running experiments

## Event plan (names are examples; keep one naming convention)
| Event | When | Key properties |
|---|---|---|
| signup_started | form shown | source, segment, variant |
| signup_completed | account created | method (email, social, sso), time_to_complete |
| email_verified | link confirmed | time since signup |
| workspace_created | tenant created | plan, template chosen |
| onboarding_step_viewed / _completed / _skipped | each step | step_key, index |
| activation_reached | the defined event | time_to_activation, steps_taken |
| teammate_invited / invite_accepted | invite flow | role, count |
| integration_connected | connection made | provider |
| trial_started / trial_extended / trial_converted / trial_expired | trial lifecycle | plan, days_used, usage |
| sample_data_added / removed | sample flow | |
| checklist_dismissed | user hides it | items_done |
Rules: events are emitted server-side for business facts (activation, conversion) and client-side for UI
interactions; include tenant id and user id (as group and identify) following the privacy policy; exclude
sample-data actions from activation metrics; respect consent and do-not-track settings; no personal data in event properties.

## Funnel and metrics
- Signup to verified to workspace to activated: conversion at each step and median time between.
- Activation rate within a window (for example 7 days) by segment and acquisition source.
- Time to value (median and 90th percentile).
- Invite rate and invite acceptance rate; seats active at day 14.
- Trial to paid rate and revenue per trial; reasons for non-conversion (exit survey, optional).
- Week-1 and week-4 retention by activation status (activated vs not).
- Support tickets per 100 signups tagged "onboarding".
Dashboards live in `product-analytics`; each metric has a definition, owner and alert threshold.

## Diagnosing drop-off
1. Find the biggest absolute loss in the funnel, not the worst percentage on a tiny step.
2. Watch session recordings or run usability sessions (five users reveal most blockers) where privacy rules allow.
3. Check technical causes first: errors, slow screens, email delivery, mobile layout, blocked scripts.
4. Compare segments: device, country, source, plan; fix the largest segment first.
5. Form a hypothesis, make one change, measure.

## Experiment rules
- One change at a time per funnel step; write the hypothesis, metric, minimum sample, duration and stop rule before starting.
- Randomise at the user (or tenant, for tenant-level changes) level; keep assignment stable across sessions.
- Use feature flags (`feature-flags`) so a bad variant is switched off instantly.
- Do not call a winner on a tiny sample; for small traffic prefer qualitative evidence and before/after on a long window, and say it is weak evidence.
- Guardrail metrics: support tickets, error rates, and downstream retention must not worsen.
- Record results in the decisions log whether positive or not.
- Never experiment on security, billing correctness or legal text.

## Test checklist
1. Fresh signup reaches activation in a real browser at 375 px and 1440 px widths (screenshots at both).
2. Double-click on submit, refresh mid-step, back button, network failure and retry create one tenant and consistent state.
3. Invited user lands in the inviting tenant; cannot create a duplicate workspace; wrong-email acceptance rejected.
4. Existing user signing up again is guided to sign in without revealing account existence in error text beyond policy.
5. Trial: start, reminders, expiry, extension, conversion tested with fake time and fake billing provider.
6. Sample data: marked, removable, excluded from analytics and billing meters.
7. Checklist items complete from real events; admin-only items hidden from members; dismissal persists.
8. Cross-tenant: onboarding state, checklist and sample data of A never visible to B; invites never cross tenants.
9. Events emitted once per action with correct properties; none contain personal data.
10. Accessibility: keyboard completion of the whole flow; focus management; screen-reader announcements.
11. Abuse controls: rate limit on signup and invites; disposable domain rules (if chosen).
12. Lifecycle emails respect preferences and stop after activation.

## Pitfalls
- Asking for everything up front "for the dashboard" and losing half the signups.
- Verification required before any value with no way to resend or change the address.
- Onboarding that is only a tour, with no real action completed.
- Checklist items that tick on click, not on outcome.
- Counting sample-data actions as activation.
- Different onboarding code paths per entry (invite, SSO, social) that drift apart; share the steps.
- Trial expiry computed from client time or a cached value.
- A tenant created twice by a retry; or an invitee creating an extra workspace.
- Celebrating vanity metrics (signups) instead of activation and retention.
- Experiments that change several things and prove nothing.
