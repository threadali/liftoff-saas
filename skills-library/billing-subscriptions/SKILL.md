---
name: billing-subscriptions
description: Implement SaaS billing - plans, pricing models (flat, per-seat, usage/metered, hybrid), checkout, subscriptions, trials, proration, dunning, invoices, tax and entitlements, with secure webhooks. Use for anything involving payments, plans or limits.
---
# Billing & subscriptions

1. **Pricing model** (with the user): flat / per-seat / usage / tiered / hybrid; trial; annual
   discount; free tier. Research competitor pricing (sourced, dated). Write `product/02-strategy/pricing.md`
   from `templates/docs/pricing.md`; record the model as an ADR — later changes need grandfathering.
2. **Provider**: pick via `stack-selector` (research current providers, fees, tax handling,
   merchant-of-record vs not, regions). Let the provider own card data — never store PANs.
3. **Data model**: tenant ↔ customer ↔ subscription ↔ plan/price; entitlements table or config
   derived from plan + add-ons + overrides; usage records for metered items.
4. **Flows**: checkout, upgrade/downgrade (proration), cancel (end of period), reactivate, seat
   changes, failed payment → dunning → grace → restricted → suspended, refunds.
5. **Webhooks**: raw-body signature verification, idempotent by event id, out-of-order safe,
   re-fetch authoritative state; reconcile nightly against the provider.
6. **Entitlements**: one `entitlements(tenant)` source; enforce where usage happens; clear
   UI for limits and upgrade path.
7. **Tests**: provider test mode, signed test events, every state transition, double delivery.
Rules in `.claude/rules/billing.md` apply.
