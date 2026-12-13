---
name: integrations-webhooks
description: Build third-party integrations (OAuth connections, API clients, imports/sync) and outbound webhooks for customers - secure, retryable and tenant-isolated. Use when connecting external services or letting customers subscribe to events.
---
# Integrations & webhooks

**Inbound integrations (we call them)**
- OAuth per tenant: state param, PKCE, minimal scopes, tokens encrypted at rest, refresh handled,
  revoke on disconnect.
- Client wrapper per provider: timeouts, retries with backoff on safe calls, rate-limit awareness,
  typed errors; never log tokens.
- Sync jobs are incremental (cursors/updated-since), idempotent, per-tenant, resumable.
- Record provider limitations in `docs/06-integrations/<provider>.md` (verified, dated).

**Inbound webhooks (they call us)** — verify signature on raw body, replay window, idempotency,
respond fast and process in a job.

**Outbound webhooks (customers subscribe)**
- Per-tenant endpoints and event types; signing secret per endpoint; signature + timestamp headers.
- Delivery via jobs: retries with backoff, auto-disable after sustained failure, delivery log and
  manual redeliver in UI.
- SSRF protection: block private/internal IP ranges, re-resolve DNS at send time, no redirects to internal.
- Versioned event payloads; document them.
