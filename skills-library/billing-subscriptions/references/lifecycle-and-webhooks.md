# Subscription lifecycle and webhooks

## Status machine (store ours, map from provider statuses)
```
trialing -> active -> past_due -> restricted(read-only) -> suspended -> canceled
active -> canceling (cancel_at set) -> canceled      active -> paused (if offered)
canceled -> active (reactivate, new checkout)
```
| Event | Action |
|---|---|
| checkout completed | Create/attach customer and subscription, set entitlements, welcome email |
| upgrade | Charge proration now or at next invoice (decide); entitlements rise immediately |
| downgrade | Usually at period end; warn about limits being exceeded (seats, storage) and what becomes read-only |
| cancel | Default end of period; keep data; offer export; win-back email later |
| payment failed | `past_due`, retries per provider schedule (verify), emails on day 0/3/7, banner in app, owner only |
| grace over | `restricted`: read and export allowed, writes blocked; then `suspended` per product decision |
| refund / dispute | Record, adjust entitlements if policy says so, alert a human for disputes |
| seat change | Update quantity, prorate, enforce new limit |

## Proration and rounding
Document: when proration is charged (immediately vs next invoice), how partial periods are computed,
rounding direction. Never calculate invoices yourself unless you are the biller; trust the provider
invoice and mirror it.

## Dunning
Provider-automated retries first; your emails wrap them (`notifications`). Show a banner with an
"update payment method" link to the customer portal. Track recoveries: the metric that proves it works.

## Webhook handler (raw body, signature, idempotent, async)
Rules: read raw bytes before JSON parsing; verify with the provider's official method; reject on failure;
check event type and account; store `provider_event_id` with a unique constraint; enqueue; return 2xx.
```ts
// TypeScript / Express, illustrative (use the provider SDK's verify function)
app.post('/webhooks/billing', express.raw({ type: '*/*' }), async (req, res) => {
  let event;
  try { event = provider.verifyWebhook(req.body, req.header('signature'), SECRET); }
  catch { return res.status(400).end(); }
  const first = await db.billingEvent.insertIfAbsent({ id: event.id, type: event.type });
  if (first) await queue.add('billing.process', { eventId: event.id });   // tenant resolved from the object, not the URL
  res.status(200).end();
});
```
```python
# Python / FastAPI, illustrative
@app.post("/webhooks/billing")
async def hook(request: Request):
    body = await request.body()                       # raw, before any parsing
    event = provider.verify(body, request.headers.get("signature"), SECRET)  # raises on failure
    if not BillingEvent.insert_if_absent(event.id, event.type):
        return Response(status_code=200)              # duplicate: acknowledge
    process_billing_event.delay(event.id)
    return Response(status_code=200)
```
```php
// PHP / Laravel, illustrative: route excluded from CSRF, uses $request->getContent() for the raw body
$payload = $request->getContent();
$event = $provider->verify($payload, $request->header('signature'));
if (BillingEvent::firstOrCreate(['provider_event_id' => $event->id])->wasRecentlyCreated) {
    ProcessBillingEvent::dispatch($event->id);
}
return response('', 200);
```

## The processor job
1. Load the event; map the provider object to our tenant through the stored customer id (never from
   metadata the client could have set, unless you set it server-side).
2. **Re-fetch** the subscription from the provider; compare `updated` timestamps and ignore stale events
   (out-of-order tolerance); write status with "only if newer".
3. Apply status and plan changes in one transaction; recompute entitlements; emit an internal event.
4. Mark the event processed; on failure retry with backoff then alert; handlers must be safe to run twice.
5. Unknown event types: log and acknowledge; do not crash the endpoint.

## Metered billing
Capture usage as `usage_record` rows with an idempotency key per action; aggregate per period in a job;
report to the provider with the same idempotency key; show current usage and estimated bill in the UI;
cap or alert before bill shock; be able to explain every line item. Late events: define the cutoff rule.

## Reconciliation (nightly job)
For each tenant (batched): fetch the provider subscription and compare status, plan, quantity, period
end with ours; fix drift by applying the provider state; alert on any difference above zero for more
than a day. Also compare invoice totals for the last period. Reconcile is the safety net for missed webhooks.

## Customer-facing billing screen
Current plan, next charge date and amount, payment method (masked, from the provider), invoices list,
usage vs limits, change plan, cancel with reason capture, update card via provider-hosted page. Visible
and editable only by owner/billing roles (`access-control`).

## Checkout integrity
Create the checkout session server-side with a price id looked up by plan key; attach tenant id in
server-set metadata; do not trust success-page redirects, wait for the webhook (or poll provider state)
before granting access; make "create checkout" idempotent per tenant and plan to avoid duplicates.
