---
name: api-design
description: Design consistent, versioned, tenant-safe APIs - style choice (REST, RPC, GraphQL), resource naming, contracts and schemas, pagination, filtering, errors, idempotency, rate limits, API keys, webhooks hooks and docs. Use when adding or changing endpoints, public APIs, SDK surfaces or internal service contracts.
---
# API design

An API is a promise to people you cannot see. Design it once, document it, test the contract, and
change it additively.

## Procedure
1. **Know the consumers**: our own web app, mobile, customers' code, partners, internal services.
   Public consumers raise the bar (versioning, keys, rate limits, docs, changelog).
2. **Pick a style** with `references/style-and-contract.md` (REST, RPC-style, GraphQL, events) and
   record it once in an ADR; stay consistent.
3. **Contract first**: write the schema (OpenAPI, JSON Schema, GraphQL schema or typed router) before
   the handler; generate docs, types and a mock where the stack allows.
4. **Tenant from auth, never from input**: the tenant comes from the verified session or API key. If a
   tenant appears in a URL it must equal the session's tenant, otherwise 404.
5. **Conventions** (details in `references/conventions-and-patterns.md`): resource naming, cursor
   pagination with stable sort and max size, filtering and sorting allow-lists, one error shape with a
   request id, idempotency keys for creates and charges, bulk and async operations, ETags for
   optimistic concurrency, rate limits per tenant and per key with headers.
6. **Security**: validate every input with a schema, authorize per object (see `access-control`),
   return 404 where existence should not leak, never echo secrets, cap payload sizes, no mass assignment.
7. **Versioning and deprecation**: additive by default; a breaking change needs a new version, a
   deprecation window, a changelog entry and a change request (`feature-preservation` rule).
8. **Docs and tests**: endpoint docs under `docs/04-api/`; contract tests; tenant negative tests;
   checklist in `references/review-and-tests.md`.

## Questions for the user (with defaults)
- "Will customers or partners call this API themselves?" Default: not at launch; keep it internal but
  versioned and documented as if it will be public.
- "Do customers need to receive events (webhooks)?" Default: later; see `integrations-webhooks`.
- "Is it fine to remove or rename a field if nobody seems to use it?" Default: no; deprecate first.
- "Do you want a public developer page with keys and a try-it console?" Default: later.

## Done when
- Every endpoint has a schema, an authorization check, a tenant scope and an error contract.
- Lists paginate by cursor with a max page size; creates with side effects accept idempotency keys.
- Docs and examples match the code (generated or contract-tested).
- Cross-tenant, unauthorized and validation negative tests pass.
- No breaking change shipped without version, notice and approval.

## Load more
- `references/style-and-contract.md`: choose REST vs RPC vs GraphQL vs events; contract tooling; versioning strategies compared.
- `references/conventions-and-patterns.md`: naming, pagination, filtering, errors, idempotency, concurrency, bulk/async, rate limits, with code for Node, FastAPI/Django, Laravel.
- `references/review-and-tests.md`: public-API extras (keys, scopes, SDKs, changelog), endpoint review checklist, test list.
- Related: `access-control`, `integrations-webhooks`, `background-jobs`, `observability`.
