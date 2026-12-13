# API style, contracts and versioning

## Styles compared
| Style | Good for | Cost | Watch out for |
|---|---|---|---|
| REST over HTTP + JSON | Public APIs, CRUD-heavy products, caching, broad tooling | Many round trips for complex screens | Inconsistent naming, over-nesting, verbs in URLs |
| RPC-style (typed procedures) | Own web/mobile client with the same codebase | Hard for third parties without generated clients | Tight coupling; versioning discipline still needed |
| GraphQL | Many clients needing different shapes of the same data | Query cost control, caching, authorization per field | Expensive queries (limit depth/complexity), N+1 resolvers, tenant filters forgotten in resolvers |
| Event / message contracts | Integrations and async flows | Delivery guarantees, schema evolution | Ordering, duplicates, replay |
| Webhooks (outbound events) | Letting customers react to changes | Reliability work (see `integrations-webhooks`) | Signing, retries, SSRF |
Default for most SaaS: **REST + JSON with an OpenAPI contract** for anything public; typed RPC allowed
internally if one team owns both ends. Do not mix three styles without a reason in the ADR.

## Contract-first workflow
1. Draft the schema (resource, fields, types, required, enums, examples).
2. Review it with the consumer (frontend, partner) before coding.
3. Generate: docs page, client types or SDK, request validators, a mock server.
4. Implement handlers behind the validators; the schema is the source of truth.
5. Contract tests in CI: responses conform to the schema; a diff check fails the build on a breaking
   change to a published schema (field removed, type narrowed, new required input).
Where the stack has typed routers or schema-first frameworks, use them (verify what the chosen framework
offers; do not invent tooling).

## Breaking vs non-breaking
| Non-breaking (allowed any time) | Breaking (needs a new version and notice) |
|---|---|
| Add an optional request field | Remove or rename a field |
| Add a response field | Change a field's type or meaning |
| Add a new endpoint or enum value (if clients are told to tolerate unknowns) | Make an optional input required |
| Loosen validation | Tighten validation on existing inputs |
| Add a new error code in a documented family | Change status codes or error shapes |
Clients must be told to ignore unknown fields. Treat enum additions as breaking for strict clients; say so in the docs.

## Versioning strategies
| Strategy | Example | Pros | Cons |
|---|---|---|---|
| URL path | `/v1/projects` | Obvious, easy routing and caching | Big-bang versions |
| Header / media type | `Accept: application/vnd.app.v2+json` | Clean URLs | Harder to test by hand |
| Date-based version header | `Api-Version: 2026-12-01` | Small incremental changes, per-key pinning | Needs request transformers |
| No version, additive only | none | Simplest | Only until the first unavoidable break |
Pin each API key or integration to a version at creation; upgrading is the customer's decision.

## Deprecation process
1. Announce (docs, changelog, email to key owners) with a date; 6-12 months for public APIs is common (product decision).
2. Add `Deprecation` and `Sunset` response headers on the old path (verify header names in the current standards).
3. Log usage per key; contact the heavy users personally.
4. Remove only after usage is zero or the date passes and approval is recorded.

## Internal service contracts
Same rules at smaller scale: schema in the repo, consumer-driven tests when several teams exist,
tenant id passed as an explicit, verified header or claim between services (signed, not user-editable).

## Documentation structure (`docs/04-api/`)
- `README.md`: auth, base URL, versioning, errors, pagination, rate limits, idempotency.
- One file or section per resource: fields table, example request and response, permissions, errors.
- `CHANGELOG.md` for the API: dated entries with Added / Changed / Deprecated / Removed.
- Quick-start with a first successful call in under five minutes.

## Decision questions to put in the ADR
1. Who calls this API, and are they trusted?
2. Which style, which schema language, which tool generates docs?
3. Versioning scheme and deprecation window.
4. Auth methods (session, API key, OAuth) and how tenant resolution works for each.
5. Rate-limit policy and how limits map to plans (`billing-subscriptions`).
