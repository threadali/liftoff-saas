---
name: product-analytics
description: Instrument product analytics and SaaS business metrics - event taxonomy, activation, retention, MRR, churn, expansion - privacy-safely and per tenant. Use when adding tracking, dashboards or reporting KPIs.
---
# Product analytics

1. Metrics tree from the brief: north-star, activation event, retention definition, and revenue
   metrics (MRR/ARR, churn, expansion, ARPA, trial→paid) with exact formulas written down.
2. Event taxonomy: `object_action` names, required properties (tenant_id, user_id, plan, source),
   a tracking plan table in `docs/analytics/tracking-plan.md`. No free-text PII in properties.
3. Server-side events for anything billing/security-relevant; client events for UX only.
4. Revenue metrics come from billing data (provider or own records), not from client events.
5. Consent: honour cookie/consent rules for the regions served; allow tenant-level opt-out if needed.
6. Tool choice: `stack-selector` (research current options; consider self-host for privacy).
7. Never report a metric you didn't compute from data. Dashboards state their data source and date.
