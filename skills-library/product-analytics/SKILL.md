---
name: product-analytics
description: Instrument product analytics and SaaS business metrics - event taxonomy, tracking plan, activation, retention, MRR, churn, expansion, funnels and experiments - privacy-safely and per tenant. Use when adding tracking, dashboards, KPI reporting or when numbers disagree.
---
# Product analytics

Goal: a small set of metrics people trust, each with a written formula, a data source and an owner.

## Ask first (plain words, recommended default)
1. "What one number tells you the product works?" Default: the count of tenants that did the core
   value action in the last 7 days (the north star).
2. "What counts as a user being activated?" Default: the first time they finish the main value
   action, within 7 days of signup.
3. "Who is allowed to see per-tenant usage?" Default: staff only; tenants see their own.
4. "Which regions do your users live in?" Default: assume strict consent rules (opt-in) until told otherwise.
5. "Buy a tool, self-host, or keep events in your own database?" Default: own database first, add a tool when a
   question needs it (see decision guide).

## Procedure
1. **Metrics tree.** Write north star, activation, retention, and revenue metrics (MRR, ARR, ARPA,
   churn, expansion, trial-to-paid) with exact formulas and edge cases (refunds, paused,
   annual plans, currency). Put them in `docs/07-operations/analytics/metrics.md`.
2. **Tracking plan** at `docs/07-operations/analytics/tracking-plan.md`: one row per event - name
   (`object_action`, past tense), when it fires, who fires it (server or client), required
   properties, owner, status. The folder is created on demand (the numbered `docs/07-operations`
   folder comes with the `docs` module; add `analytics/` when you start tracking).
3. **Choose the pipeline** (decision guide): own table, product-analytics service, warehouse,
   or a mix. Wrap sends behind one `track()` function so the vendor can change.
4. **Identity and tenancy.** Every event carries `tenant_id` and a pseudonymous `user_id`.
   Tenant comes from the verified session on the server, never from the client payload.
5. **Server first.** Anything tied to money, security or data change fires server-side after the
   change commits. Client events are for UX (clicks, views) and are treated as untrusted.
6. **Revenue metrics** come from billing records, not from events. Reconcile monthly.
7. **Consent and privacy.** Gate non-essential tracking on consent; no free text, emails or
   payloads in properties; honour deletion requests (see `compliance-privacy`).
8. **Dashboards.** Each shows its data source, formula link and "as of" time. Add a data-quality
   check: events per day per type, alerting on drops to zero.
9. **Experiments** only with a written hypothesis, a primary metric, a sample size estimate and a stop rule.

## Done when
- Every metric in the tree has a formula and a source; the tracking plan matches the code (grep the event names).
- A test fires each critical event and asserts its required properties.
- A cross-tenant test shows tenant A cannot query tenant B's events or counts.
- Revenue figures match the billing provider for one sample month.
- Nobody can read a number without knowing where it came from.

## Load more
- `references/decision-guide.md` - own table vs service vs warehouse; consent models; identity.
- `references/event-taxonomy-and-metrics.md` - naming, property rules, metric formulas, funnels, cohorts.
- `references/implementation-patterns.md` - example snippets for three stacks, server-side capture, outbox.
- `references/pitfalls-and-tests.md` - failure list and a test checklist. Read before sign-off.
