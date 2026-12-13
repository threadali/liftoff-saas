---
name: billing-subscriptions
description: Implement SaaS billing - plans, pricing models (flat, per-seat, usage/metered, hybrid), checkout, subscriptions, trials, proration, dunning, invoices, tax, refunds and entitlements, with secure idempotent webhooks and nightly reconciliation. Use for anything involving payments, plans, limits or customer billing screens.
---
# Billing and subscriptions

Rules in `.claude/rules/billing.md` apply: signed raw-body webhooks, idempotent handlers, prices only
from the server or provider, integer money, one server-side entitlement source.

## Procedure
1. **Pricing model** with the user (compare in `references/pricing-and-provider.md`): flat, per-seat,
   usage, tiered, hybrid; trial; annual discount; free tier. Research competitor pricing, sourced and
   dated. Write `product/02-strategy/pricing.md` from `templates/docs/pricing.md`; record an ADR. Later
   changes need grandfathering rules written now.
2. **Provider**: run `stack-selector` (fees, tax handling, merchant-of-record or not, countries, payout
   regions, customer portal, metering support). The provider owns card data; never store card numbers.
3. **Data model**: tenant - billing customer - subscription - plan/price; `entitlement` derived from plan +
   add-ons + overrides; `usage_record` for metered items; `billing_event` log of every webhook processed.
4. **Flows**: checkout, upgrade/downgrade with proration, cancel at period end, reactivate, seat
   changes, failed payment -> dunning -> grace -> restricted -> suspended, refunds, invoices and receipts,
   tax IDs. State machine in `references/lifecycle-and-webhooks.md`.
5. **Webhooks**: verify on the raw body, dedupe by event id, tolerate out-of-order delivery, re-fetch the
   authoritative object, process in a job, answer 2xx quickly; reconcile nightly. Code in the same file.
6. **Entitlements**: one `entitlements(tenant)` function; enforce where usage happens; UI shows limits
   and an upgrade path; see `access-control` for permission vs entitlement.
7. **Money**: integer minor units + currency code; rounding rules written; no floats; display formatting only at the edge.
8. **Tests and checklist**: `references/testing-and-pitfalls.md`; provider test mode and signed test events only.

## Questions for the user (with defaults)
- "How will you charge: per account, per person, by usage, or a mix?" Default: tiered plans with a seat or
  usage limit; add metering only once the limit is clear.
- "Free trial: with or without a card?" Default: 14 days, no card, downgrade to read-only at expiry.
- "Which countries will you sell to, and who handles sales tax?" Default: a merchant-of-record or
  provider tax tool, to avoid registering in many places yourself (verify live, dated).
- "What happens when a payment fails?" Default: 3 retries over about 2 weeks, emails, read-only, then suspend.

## Done when
- A test-mode customer can subscribe, upgrade, downgrade, cancel, fail a payment and recover, and the
  entitlements and screens change correctly each time.
- The same webhook delivered twice, or out of order, leaves one correct state.
- No plan name or price is trusted from the browser; limits block at the point of use.
- The nightly reconcile shows no drift, and mismatches create an alert.

## Load more
- `references/pricing-and-provider.md`: pricing model trade-offs, provider selection questions, tax and merchant-of-record, plan data model.
- `references/lifecycle-and-webhooks.md`: state machine, proration and dunning, webhook handler code (Node, Python, PHP), metering, reconciliation.
- `references/testing-and-pitfalls.md`: test matrix, failure cases, security and compliance checklist.
- Related: `integrations-webhooks`, `notifications` (receipts, dunning), `onboarding-flows` (trials), `compliance-privacy`.
