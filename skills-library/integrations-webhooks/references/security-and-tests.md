# Integration and webhook security, and tests

## SSRF protection for outbound webhooks and any user-supplied URL
Customers give you URLs; attackers give you `http://169.254.169.254/` or internal hosts.
- Allow only `https` (and `http` only if the product truly needs it, off by default in production).
- Resolve the hostname yourself, check **every** resolved address against a block list: loopback, private
  ranges, link-local, cloud metadata addresses, multicast, unique-local IPv6, IPv4-mapped IPv6.
- Connect to the validated IP (pin it) so DNS rebinding cannot swap the address after the check; re-resolve and re-check on every attempt.
- Do not follow redirects, or re-validate each hop with the same rules.
- Restrict ports (for example 443 and 8443) and cap response size and time.
- Prefer sending from an isolated egress path or a dedicated sender service with no access to internal networks.
- Block the app's own domain to avoid loops and internal API reach.

## Secrets and tokens
- Provider tokens and webhook secrets in a secret store or encrypted columns; decrypt only in the worker or client that needs them.
- Never log headers, tokens or full payloads; redact in error reporting.
- Rotate on staff leaving or suspected leak; support a rotation flow without downtime.
- Least scopes at OAuth consent; request more later only when the feature needs it.
- Our own signing secrets are different per endpoint; never reuse across tenants.

## Threats and defences
| Threat | Defence |
|---|---|
| Forged inbound webhook | Signature on raw body, timestamp window |
| Replayed webhook | Timestamp tolerance + event id dedupe |
| Event for a different tenant | Tenant derived from stored connection/account id, not from payload fields alone |
| Token theft from the database | Encryption at rest with key outside the database |
| Confused deputy (connecting someone else's account) | Bind `state` to session and tenant; unique external account |
| SSRF via customer URL | Rules above |
| Webhook endpoint abuse as DDoS | Per-tenant delivery rate limits, endpoint caps, auto-disable |
| Data over-sharing in events | Payload built from an allow-list of fields, tenant-scoped query |
| Provider outage cascading | Timeouts, circuit breaker, queue isolation |
| Malicious payload to our parser | Validate with a schema, size limit, safe JSON parsing |
| Stale provider data after disconnect | Revoke, purge or mark per policy, stop jobs |

## Test list
Inbound webhooks
1. Valid signature accepted; altered body, missing header, wrong secret, old timestamp rejected.
2. Parsed-then-reserialised body fails verification (guards the raw-body rule).
3. Duplicate event id processed once; out-of-order events converge to the right state.
4. Event with another tenant's account id does not touch this tenant.
5. Endpoint answers fast even if processing is slow (processing is async).

Outbound and connections
6. Delivery signature verifies with the documented sample code.
7. Retries follow the schedule; endpoint disabled after the failure window; redeliver works with the same event id.
8. URL validation blocks loopback, private, link-local, metadata IPs, redirects to them, and DNS that flips between checks.
9. Tenant A's endpoints never receive tenant B's events (create two tenants, emit, assert).
10. OAuth: wrong `state`, reused `state`, state from another session all rejected; tokens stored encrypted; disconnect revokes.
11. Token refresh under concurrency refreshes once; `invalid_grant` marks needs_reauth and notifies.
12. Sync run interrupted and resumed produces the same data; running twice produces no duplicates.
13. Rate limit from a provider (429) triggers backoff, not a retry storm; one tenant's limit does not stall others.
Use recorded or fake provider servers; never real accounts or live keys in tests.

## Pitfalls
- Verifying the signature after JSON parsing (bytes differ) or comparing with `==` (timing leak).
- Doing the work inside the webhook request, then timing out and getting retried into duplicates.
- Trusting `metadata.tenant_id` in a payload that a customer or attacker could set.
- Storing tokens in plain text "for now".
- Sending customer webhooks synchronously from the request that caused the event.
- No delivery log, so support cannot answer "did you send it?".
- Changing the payload shape without a version.
- Forgetting that provider retry behaviour differs: some stop after hours, some after days. Check and write it down, dated.
- Integrations with no disconnect or exit plan.
