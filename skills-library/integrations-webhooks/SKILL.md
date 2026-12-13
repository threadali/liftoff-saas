---
name: integrations-webhooks
description: Build third-party integrations (OAuth connections, API clients, imports/sync, marketplaces) plus inbound and outbound webhooks for customers - signed, replay-safe, retryable, SSRF-safe and tenant-isolated. Use when connecting external services, receiving provider events, or letting customers subscribe to events.
---
# Integrations and webhooks

Three directions, three sets of risks: **we call them** (outbound API client), **they call us** (inbound
webhook), **customers subscribe to us** (outbound webhook). Rules from `.claude/rules/billing.md` and
`security.md` apply: raw-body signature verification, idempotency, tenant context re-established.

## Procedure
1. **Inventory**: which services, which direction, which data, which tenants connect them, who owns the
   relationship. Write one file per provider in `docs/06-integrations/<provider>.md` with verified, dated
   limits (rate limits, scopes, pagination, webhook retry rules): "verify live, as of <date>, source <url>".
2. **Connection model**: per-tenant `connection(tenant_id, provider, status, scopes, external_account_id,
   token_ref, created_by, last_ok_at)`; tokens encrypted at rest; revoke on disconnect; show status and
   re-connect prompts in the UI (`references/inbound-integrations.md`).
3. **OAuth connect**: state bound to session and tenant, PKCE, minimal scopes, exact redirect, refresh
   handling, token never logged. Details and code in the same file.
4. **API client wrapper** per provider: timeouts, retries with backoff for safe calls, rate-limit awareness,
   typed errors, idempotency keys, pagination helpers, fakes for tests.
5. **Sync jobs** (`background-jobs`): incremental by cursor or updated-since, idempotent upserts keyed by
   external id and tenant, resumable, per-tenant fairness, conflict policy written down.
6. **Inbound webhooks**: verify signature on the raw body, check timestamp window, dedupe by event id,
   store then process in a job, answer 2xx fast; map to a tenant through the stored connection, never
   from the payload alone (`references/webhook-receiving-and-sending.md`).
7. **Outbound webhooks for customers**: per-tenant endpoints and event types, per-endpoint signing secret,
   signature and timestamp headers, retries with backoff, auto-disable on sustained failure, delivery log,
   manual redelivery, versioned payloads, SSRF protection.
8. **Security and tests**: `references/security-and-tests.md`.

## Questions for the user (with defaults)
- "Which tools must customers connect first?" Default: the two most requested; build a generic connection
  model so the rest are copy-paste.
- "Do customers need to receive events from us (to Zapier-like tools or their own servers)?" Default: later; start with a documented event list.
- "If a connection breaks, who should be told and how?" Default: the tenant owner by email and an in-app banner.
- "Is it fine to read only, or must we also write back?" Default: read-only first.

## Done when
- A tenant can connect, see status, disconnect, and re-connect; tokens are encrypted and revoked on disconnect.
- Sync is incremental and idempotent; interrupting and rerunning changes nothing.
- Webhook endpoints reject bad signatures, replays and duplicates; processing is asynchronous.
- Outbound deliveries are signed, retried, logged and cannot reach private networks.
- Tenant A's connection, tokens, events and deliveries never touch tenant B.

## Load more
- `references/inbound-integrations.md`: connection model, OAuth flow, client wrapper, sync design, provider doc template.
- `references/webhook-receiving-and-sending.md`: receive and send webhooks with signing, retries, ordering, code for three stacks.
- `references/security-and-tests.md`: SSRF defence, secret handling, abuse cases, test list.
- Related: `billing-subscriptions`, `background-jobs`, `api-design`, `notifications`, `observability`.
