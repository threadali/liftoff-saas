# Calling third-party services: connections, OAuth, clients, sync

## Connection model (illustrative)
```
connection(id, tenant_id, provider, status[active|needs_reauth|revoked|error], scopes[], external_account_id,
           token_ref, refresh_token_ref, expires_at, created_by, created_at, last_ok_at, last_error)
UNIQUE (tenant_id, provider, external_account_id)
```
- `token_ref` points to an encrypted secret store or an encrypted column (application-level envelope
  encryption with a key from the secret store); tokens are never selected into logs or API responses.
- Who may connect: a permission such as `integration.manage` (`access-control`).
- Disconnect = revoke at the provider (if supported), delete tokens, stop jobs, keep or purge synced data per choice.
- A connection belongs to a tenant, not a user, unless the provider scope is personal: decide and document.

## OAuth connect flow
1. User clicks Connect; server creates `state` (random, stored with tenant id, user id, expiry 10 min) and a PKCE verifier.
2. Redirect to the provider's authorize URL with minimal scopes and the exact registered redirect URI.
3. Callback: load `state`, check it matches this browser session and is unused; reject otherwise.
4. Exchange the code (with the verifier); store tokens encrypted; fetch the account id and display name;
   enforce unique (tenant, provider, account) to prevent attaching one external account to two tenants without a decision.
5. Redirect back to the settings page with a success banner. Failure shows plain language, not provider errors.
```ts
// TypeScript, illustrative: callback handler essentials
const st = await oauthState.consume(req.query.state);            // single use, tenant-bound
if (!st || st.userId !== session.userId) return res.status(400).end();
const tok = await provider.exchange(req.query.code, st.codeVerifier);
await connections.upsert({ tenantId: st.tenantId, provider: 'acme', accountId: tok.account, tokenRef: await vault.put(tok) });
```
Python and PHP follow the same shape; use a maintained OAuth library per stack rather than hand-writing flows.

## Token refresh
Refresh before expiry with a lock per connection so parallel jobs do not refresh simultaneously and
invalidate each other; on `invalid_grant` mark `needs_reauth`, stop sync, notify the owner. Store the
rotated refresh token atomically.

## Client wrapper checklist
- Base URL, auth header injection, version header; one place per provider.
- Timeouts (connect and read), a sensible overall deadline, bounded retries with jittered backoff on
  network errors, 429 (obey `Retry-After`) and 5xx for idempotent calls only.
- Idempotency keys on creates where the provider supports them.
- Typed errors: `AuthExpired`, `RateLimited`, `NotFound`, `ProviderDown`, `Invalid`; callers handle by type.
- Rate-limit awareness: per-connection token bucket so one tenant cannot burn the shared application quota.
- Pagination iterators; response size limits; schema validation of responses (providers change).
- Never log request bodies with personal data or any authorization header.
- Circuit breaker per provider so an outage does not exhaust workers.
- A fake implementation of the same interface for tests and for local development.

## Sync design
| Choice | Options | Default |
|---|---|---|
| Direction | read-only, write-back, two-way | read-only first |
| Trigger | polling, provider webhooks, both | webhooks to trigger + periodic poll to repair |
| Scope | full on connect, then incremental | initial import as a resumable job with progress |
| Cursor | updated-since timestamp, change token, page cursor | provider's change token if available |
| Identity | external id stored per tenant | upsert by (tenant, provider, external_id) |
| Conflicts | last write wins, provider wins, ours wins, manual | provider wins for read-only data; write down the rule |
| Deletes | tombstone events, periodic full list diff | soft-delete locally, purge per retention |
Two-way sync needs echo suppression (do not re-send what you just received) and a field-level ownership
table. Treat it as a feature of its own with its own test plan.

## Per-provider doc (`docs/06-integrations/<provider>.md`)
```
Provider / purpose / owner
Checked on: <date>     Sources: <URLs>
Auth: type, scopes requested and why, token lifetime
Limits: rate limits, page size, payload size, webhook retry/ordering guarantees (verified)
Endpoints used: list
Data mapping: external field -> our field, transforms
Sync: cursor, schedule, conflict rule, delete handling
Failure modes: and what the user sees
Test double: where the fake lives
Exit: how to remove the integration and its data
```
Never invent limits; if unverified, write "unknown, verify before launch".

## Marketplace and partner integrations
Listing in another product's marketplace needs their review: privacy policy, scopes justification,
screenshots, support contact, security questionnaire. Plan for the review time in the roadmap. Keep one
internal contract (event names, auth) so you do not fork logic per partner.

## Customer-facing connection UI
Status chip (connected, needs attention, disconnected), last sync time, what data is shared, which
scopes were granted, buttons to reconnect and disconnect, a plain explanation of what happens on disconnect.
Errors say what to do next ("Reconnect to continue syncing"), not provider error codes.
