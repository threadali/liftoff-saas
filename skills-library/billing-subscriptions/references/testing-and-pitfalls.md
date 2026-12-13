# Billing tests, pitfalls and security checklist

## Test matrix (provider test mode or a fake adapter; no live keys, no real money)
| Scenario | Expect |
|---|---|
| New checkout success | Subscription active, entitlements set, receipt email queued |
| Checkout abandoned | Nothing granted; tenant stays on previous plan |
| Same webhook delivered twice | One state change, second acknowledged with no effect |
| Webhooks out of order (cancel before update) | Final state matches provider after re-fetch |
| Bad signature / altered body / missing header | 400, no state change, logged |
| Body parsed before verification (regression test) | Verification fails: keep the raw-body test |
| Upgrade mid-cycle | Proration per policy, entitlements rise at once |
| Downgrade above limits | Warned, blocked or scheduled for period end; no data deleted |
| Payment fails then succeeds | past_due then active; banner clears; emails sent once |
| Payment keeps failing | Grace, restricted (read-only), suspended per timings |
| Cancel at period end then reactivate | No double charge; entitlements continuous |
| Refund / dispute event | Recorded; policy applied; human alerted for disputes |
| Seat added over limit | Blocked with `reason: plan_limit` |
| Trial expiry without payment | Downgrade or lock per decision; data preserved |
| Tenant A webhook/customer id never affects tenant B | Cross-tenant negative test |
| Client sends a price or plan id | Ignored/validated against server catalog |
| Metered usage replay (same idempotency key) | Counted once |
| Reconcile job with injected drift | Detects and fixes, raises an alert |
Time travel: use the provider's test clocks or fake the clock to test trials, renewals and dunning.

## Pitfalls
- Granting access on the redirect after checkout instead of on a verified event.
- Trusting `metadata.tenant_id` from a client-created session.
- Treating the first event as truth although a newer one already arrived.
- Using floats for prices or tax; mixing currencies in one sum.
- Hard-coding plan names in feature checks, which breaks the moment you add a plan or a custom deal.
- Deleting data at downgrade or cancel: always keep, restrict instead, and communicate.
- Webhook endpoint behind CSRF protection or a body-parsing middleware that changes bytes.
- Retries that create duplicate invoices because the create call lacked an idempotency key.
- Letting support grants (overrides) live forever: they need reason, expiry and an audit trail.
- Showing the full price incl./excl. tax inconsistently across pages.
- Forgetting that team members (not only owners) may see billing screens: check roles.
- Ignoring failed webhook deliveries in the provider dashboard: alert on sustained failures.

## Security and compliance checklist
- [ ] Signature verified on raw body with the official method; secret from the secret store; rotation documented.
- [ ] Idempotency table with unique constraint; processed status; poison-event alert.
- [ ] Re-fetch authoritative state before acting on money or access.
- [ ] No card data on our servers or logs (the provider's hosted fields or checkout only); scope of
      payment-card compliance understood and noted (verify requirements for the integration style you use).
- [ ] Only owner/billing roles manage billing; changes audited.
- [ ] Prices and plan ids come from the server catalog.
- [ ] Money in integer minor units with currency code; rounding documented.
- [ ] Nightly reconciliation with alerting.
- [ ] Refund, cancellation and renewal terms visible before purchase (consumer and business rules vary: ask counsel).
- [ ] Dunning, receipt and cancellation emails reviewed for tone and legality.
- [ ] Data retention for invoices follows tax record rules (verify locally); deletion flow keeps what law requires.
- [ ] Live keys exist only in production; staging uses test mode.

## Observability
Metrics: webhook failures, processing lag, past_due count, recovery rate, reconcile diffs, MRR by plan.
Dashboards for support: tenant billing timeline (events in order) so staff can explain any charge.

## Handover note for the owner
"Billing is where mistakes cost real money. We never trust the browser for prices, we wait for the
payment company's signed message before unlocking anything, and a nightly check compares our records
with theirs. If anything differs, you get an alert."
