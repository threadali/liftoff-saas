# Event taxonomy and metric formulas

## Naming
- `object_action`, lower snake case, past tense: `invoice_paid`, `member_invited`, `report_exported`.
- One name per real-world thing. If you rename, add a new event and retire the old one in the plan; never reuse a name for a new meaning.
- Funnel steps are separate events, not one event with a `step` property.
- Property names are consistent across events (`plan`, not `plan` here and `tier` there).

## Required properties on every event
| Property | Source | Notes |
|---|---|---|
| `event_id` | generated | uuid, used for dedupe |
| `occurred_at` | server clock | UTC, ISO 8601; also keep `received_at` |
| `tenant_id` | verified session | never from request body |
| `user_id` | verified session | pseudonymous uuid; null for system events |
| `actor_type` | server | user, staff, system |
| `plan` | server snapshot | plan at the time of the event |
| `source` | server or client | web, api, import, job |
| `app_version` | build | helps link a drop to a release |

## Property rules
- Allowed: ids, enums, counts, booleans, bands (team size "11-50").
- Not allowed: emails, names, free text, full URLs with tokens, file contents, prompts, payment data.
- Enums are listed in the tracking plan; unknown values are rejected or mapped to `other` by the wrapper.
- Keep at most about 15 properties per event; wide events are hard to maintain.

## Tracking plan row (example)
| Event | Fires when | Side | Required properties | Owner | Status |
|---|---|---|---|---|---|
| `project_created` | after the DB commit | server | tenant_id, user_id, plan, template_used | Product | Implemented |

## Metric formulas (write these down in `metrics.md`)
- **Activation rate** = tenants that reached the activation event within 7 days of signup / tenants that signed up in that week.
- **Weekly active tenants** = distinct tenants with at least one core value action in the 7 days; say what counts as core.
- **Retention (cohort)** = of tenants that activated in month M, share still active in month M+n. Define "active" once.
- **MRR** = sum of normalised monthly recurring charges of active subscriptions at a date. Annual price / 12. Exclude one-off fees, tax, trials with no charge. Currency: convert at a stated rate or report per currency.
- **New / expansion / contraction / churned MRR** = change in MRR split by cause; they must sum to the net change.
- **Logo churn** = tenants lost in period / tenants at start of period.
- **Net revenue retention** = (start MRR + expansion - contraction - churn) / start MRR, for the starting cohort only (new customers excluded).
- **ARPA** = MRR / active paying tenants.
- **Trial to paid** = trials that converted within the trial length plus a grace window / trials that ended in the period.
- **Payback / LTV**: only after 12 months of data; mark Unknown before that. Do not use a made-up lifetime.

Edge cases to decide once: refunds, failed payments grace period, paused plans, plan changes mid-cycle, discounts, multiple subscriptions per tenant, tenants merged or split.

## Funnels and cohorts
- A funnel is an ordered list of events with a time window; count tenants, not events.
- Cohorts are defined by signup month and by plan; show sample size next to every percent.
- Small numbers: under about 30 tenants in a cell, show the count, not the percent.

## Data quality checks
- Daily count per event type; alert if zero or down more than a set percent versus the same weekday last week.
- Share of events missing `tenant_id` must be zero; failing events go to a dead-letter table, not silently dropped.
- Monthly: reconcile paying tenant count and MRR with the billing provider; write the difference in the report.
- Track the tracking plan like code: pull requests that add events update the plan in the same change.

## Worked example: a project-management SaaS (illustrative)
- North star: weekly active tenants that completed at least 3 tasks.
- Activation: tenant created a project, invited one teammate, completed one task within 7 days.
- Events: `account_created`, `project_created`, `member_invited`, `invite_accepted`, `task_completed`, `subscription_started`, `subscription_changed`, `subscription_cancelled`.
- Funnel: `account_created` -> `project_created` -> `member_invited` -> `invite_accepted` -> `task_completed`.
- Revenue: MRR from the billing provider's subscription list, snapshotted daily into `mrr_snapshot (date, tenant_id, mrr_minor, currency)`.

## Snapshot tables for revenue
Event streams are bad at "state on a date". Keep a daily snapshot of each tenant's plan, status
and MRR; most revenue questions (churn, expansion, NRR) are then simple joins between two dates.

## Segment cuts worth having from day one
- By plan and by signup month.
- By company size band (self-declared at onboarding, mark `Unknown` otherwise).
- By acquisition source (only if you collect it with consent).

## Reporting rhythm
- Weekly: activation, weekly active tenants, new MRR, churned MRR. Five numbers, one page.
- Monthly: cohorts, NRR, reconciliation with billing, data-quality log.
- Each report states the date range and data cut-off time.

## Deprecating an event
1. Mark it Deprecated in the plan with a date and the replacement name.
2. Dual-fire old and new for one full reporting period so charts can be compared.
3. Remove the old call, keep the row in the plan as Removed with the date. Ids and names are never reused.

## Naming examples to avoid
- `clicked_button` (says nothing about meaning), `Page View 2` (versioned by accident), `user_signed_up_with_google_on_mobile_v2` (properties belong in properties).
- Use `account_created` with `method` and `device_class` properties instead.
