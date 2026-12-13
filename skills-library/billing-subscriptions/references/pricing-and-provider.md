# Pricing models and provider selection

Anything naming a vendor, a fee, a tax rule or a limit is a point-in-time fact: write
"verify live, as of <date>, source <url>" next to it, or leave it out.

## Pricing models
| Model | Customer sees | Revenue shape | Build cost | Watch out for |
|---|---|---|---|---|
| Flat tiers (Good/Better/Best) | Simple choice | Predictable | Low | Value gaps between tiers, "everything in Pro" creep |
| Per seat | Pay per person | Grows with team | Low-Medium | Seat sharing, contractors, admin seat disputes |
| Usage / metered | Pay for what you use | Variable, scales with value | High (metering, invoices, caps) | Bill shock; need previews, caps, alerts |
| Tiered with included usage | Plan + allowance + overage | Predictable base + growth | Medium | Overage rules must be clear and tested |
| Hybrid (platform fee + seats + usage) | Most flexible | Best fit for value | Highest | Complexity in UI and support |
| Freemium | Free forever tier | Conversion-driven | Medium | Abuse, support load; set hard limits |
| One-time / lifetime | Pay once | Cash up front | Low | Ongoing cost with no recurring income; avoid for hosted services |
Choose by: what unit grows with the customer's value, how predictable buyers need the bill to be, and
how much billing complexity the team can maintain. Default: tiers + one clear limit (seats or usage).

## Decisions to record (ADR)
Currency set; monthly vs annual (and discount); trial length and card policy; free tier limits;
overage vs hard stop; grandfathering of old prices; refund policy; who may change plans (owner/billing role);
tax display (inclusive or exclusive); invoicing for enterprise (manual, purchase orders).

## Provider selection questions (ask each candidate)
1. Is it a **merchant of record** (it sells to the customer, handles tax and compliance) or a payment
   processor (you are the seller, you handle tax registration)? Trade: less admin vs higher fee and less control.
2. Countries you can sell to and countries where you can receive payouts (check the owner's country early).
3. Tax: calculation, collection, filing support, VAT/GST validation of tax IDs.
4. Subscription features: trials, proration, pauses, coupons, quantity, metered billing, add-ons, schedules.
5. Customer portal (update card, invoices, cancel) hosted or build your own.
6. Webhooks: signing method, retries, event ordering guarantees, test mode and CLI for local events.
7. Data export and exit cost; can you migrate card tokens to another provider?
8. Fees, payout schedule, dispute (chargeback) fees; verify live with date and source.
9. SCA / 3-D Secure handling and local payment methods needed by your customers.
10. Fraud tooling and dispute evidence support.
Keep a thin `BillingProvider` adapter (create customer, create checkout, change plan, cancel, fetch
subscription, parse webhook) so tests use a fake and a later switch touches one module.

## Data model (illustrative, relational)
```
plan(id, key, name, interval, currency, amount_minor, provider_price_id, active)
entitlement_def(key, type[bool|limit|metered], description)
plan_entitlement(plan_id, key, value)
billing_customer(tenant_id UNIQUE, provider_customer_id, tax_id, billing_email, address)
subscription(id, tenant_id, plan_id, status, provider_sub_id, current_period_end, cancel_at,
             trial_end, quantity, updated_from_event_at)
entitlement_override(tenant_id, key, value, reason, expires_at, created_by)   -- support grants, audited
usage_record(tenant_id, meter, quantity, period, idempotency_key UNIQUE)
billing_event(provider_event_id UNIQUE, type, received_at, processed_at, status, payload_ref)
invoice_cache(tenant_id, provider_invoice_id, amount_minor, currency, status, hosted_url)
```
`entitlements(tenant) = merge(plan defaults, add-ons, overrides)` computed in one function; cache per
tenant with invalidation on subscription or override change.

## Entitlement types
- Boolean feature (`sso: true`), numeric limit (`seats: 10`), metered allowance (`api_calls: 100000/month`).
- Enforcement points: seat limit when inviting; storage when uploading; feature flag at route level;
  metered counter when the action happens (see `feature-flags` for gating UI).
- Soft limits warn at 80 and 100 percent; hard limits block with `reason: plan_limit`.

## Grandfathering and price changes
Never edit a live price: create a new price, move new customers, migrate old ones deliberately with
notice (law and contract may require notice). Store the price id on the subscription, not just the plan name.

## Tax and invoices (verify per jurisdiction with a professional)
Collect country and, for businesses, tax ID; validate format; zero-rate rules differ; keep invoice
numbering sequential per issuer as local law requires; store invoice PDFs or provider links; do not
claim compliance this template cannot verify. Merchant-of-record models change who is liable: read the contract.
