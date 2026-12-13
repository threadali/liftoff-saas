# Webhooks: receiving and sending

## Receiving (they call us)
Checklist, in order:
1. Read the **raw bytes** of the body before any parsing or middleware that re-serialises JSON.
2. Verify the signature with the provider's documented algorithm and a constant-time compare; reject with 400/401 on failure.
3. Check the timestamp in the signed content is within a tolerance (for example 5 minutes) to block replays.
4. Check the event type is one you handle and the account/connection identifies a tenant of ours.
5. Insert `(provider, event_id)` with a unique constraint; if it exists, return 200 and stop.
6. Enqueue processing; return 2xx within a few seconds. Heavy work happens in the job (`background-jobs`).
7. In the job: tolerate out-of-order and duplicates; re-fetch the object from the provider when state matters; apply "only if newer".
8. Failures retry with backoff; sustained failures alert. Keep a table of received events for debugging with payload references and retention.
```ts
// Node/Express, illustrative
app.post('/hooks/acme', express.raw({ type: 'application/json' }), async (req, res) => {
  if (!acme.verify(req.body, req.header('x-acme-signature'), req.header('x-acme-timestamp'), SECRET)) return res.status(401).end();
  const ev = JSON.parse(req.body.toString('utf8'));
  if (await events.seen('acme', ev.id)) return res.status(200).end();
  await events.store('acme', ev.id, req.body); await queue.add('acme.process', { eventId: ev.id });
  res.status(200).end();
});
```
```python
# Django, illustrative
@csrf_exempt
def acme_hook(request):
    body = request.body                                  # raw bytes
    if not verify(body, request.headers.get("X-Acme-Signature"), request.headers.get("X-Acme-Timestamp")):
        return HttpResponse(status=401)
    ev, created = Event.objects.get_or_create(provider="acme", event_id=json.loads(body)["id"], defaults={"raw": body})
    if created: process_event.delay(ev.id)
    return HttpResponse(status=200)
```
```php
// Laravel, illustrative: exclude route from CSRF; use $request->getContent()
if (! Acme::verify($request->getContent(), $request->header('X-Acme-Signature'), $request->header('X-Acme-Timestamp'))) abort(401);
```
Each provider has its own header names and signing scheme: read the docs and use the official helper or SDK
function when one exists; do not guess the algorithm.

## Sending (customers subscribe)
Data model:
```
webhook_endpoint(id, tenant_id, url, secret_ref, event_types[], status[active|disabled], api_version, created_by)
webhook_event(id, tenant_id, type, payload_ref, created_at)
webhook_delivery(id, endpoint_id, event_id, attempt, status, http_status, response_ms, next_attempt_at, error)
```
Flow: business code emits an internal event (via outbox) -> fan-out job creates deliveries for matching
active endpoints of that tenant -> delivery job sends -> records result.

Request format:
- `POST` JSON with `id`, `type`, `created`, `api_version`, `data`; `Content-Type: application/json`.
- Headers: `X-Webhook-Id`, `X-Webhook-Timestamp`, `X-Webhook-Signature` = HMAC (SHA-256) of `timestamp + "." + raw body`
  with the endpoint's secret. Document verification code for customers in three languages.
- Secret per endpoint, shown once at creation, rotatable with an overlap period (sign with both for a while).
- Timeout (for example 10 s), no redirects followed to other hosts, response body ignored beyond a small cap.

Retries: backoff schedule (for example 1 min, 5 min, 30 min, 2 h, 6 h, 24 h), treat 2xx as success,
410 may disable, 4xx other than 408/429 may be retried less. After a window of sustained failure (for example
3 days) disable the endpoint and email the owner. Customers can re-enable and **redeliver** any event
from the UI; replay uses the original event id so their dedupe still works.

Delivery guarantees to state in the docs: at-least-once, no ordering guarantee (include `created` and a
sequence or object version so consumers can order), event ids unique, retries for N days.

## Event catalogue
Document each event: name (`project.created`), when it fires, payload schema, example, since which API
version. Never remove or change meaning of a field in a published version (`api-design` rules). Keep payloads
small and let consumers fetch details by id, or include a snapshot, but be consistent. Include no secrets
and only data the subscribing tenant owns.

## UI for customers
Endpoint list with status and last delivery; create/edit with event checkboxes and a test "send sample event"
button; delivery log with request, response status, timing, and Redeliver; signing secret reveal-once and
rotate; clear disabled-endpoint banner with reason. Permission `webhook.manage`.

## Observability
Metrics: delivery success rate, latency, queue age, disabled endpoints; per-tenant breakdown for support.
Logs: delivery id, endpoint id, tenant id, status; never the secret or payload bodies containing personal data.
