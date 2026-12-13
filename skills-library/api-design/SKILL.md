---
name: api-design
description: Design consistent, versioned, tenant-safe APIs - resource naming, contracts/schemas, pagination, errors, idempotency, rate limits and docs. Use when adding or changing endpoints, public APIs or SDK surfaces.
---
# API design

- Choose style per consumer (REST, RPC, GraphQL, event) and record it once in an ADR; stay consistent.
- Contract first: schema for request/response; generate docs and types from it where the stack allows.
- Tenant comes from auth, never from a path/body value the caller can change. If a tenant id
  appears in the URL, it must match the session's tenant.
- Pagination: cursor-based for lists that grow; stable sort; max page size.
- Errors: one shape (code, message, details, request id). Don't leak internals or existence of
  other tenants' resources (404 over 403 where appropriate).
- Idempotency keys for create/charge/side-effect endpoints. Retries safe.
- Rate limits per tenant and per token; return limit headers.
- Versioning: additive changes by default; breaking changes need a new version + deprecation window
  recorded as a change request. Never remove a field silently.
- Public API keys: scoped, hashed at rest, rotatable, show once.
Output: endpoint docs under `docs/04-api/` and contract tests.
