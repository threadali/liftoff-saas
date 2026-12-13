---
description: Multi-tenant isolation rules
paths:
  - "**/api/**"
  - "**/routes/**"
  - "**/controllers/**"
  - "**/services/**"
  - "**/repositories/**"
  - "**/models/**"
  - "**/db/**"
  - "**/database/**"
  - "**/middleware/**"
  - "**/jobs/**"
  - "**/workers/**"
  - "**/queues/**"
  - "**/cache/**"
---
# Tenant isolation (applies whatever tenancy model project.yml records)
This full rule set applies at **Teams** and **Enterprise** (`project.yml -> level`). At **Solo** the
only rule is: scope every read and write by the account id from the session (each user has a hidden
one-member account). Moving up a level turns the rest on; see tenancy-architect `references/growth-levels.md`.

- Resolve the tenant once, from the verified session/token, into a request-scoped context.
  Never from the request body, a query param alone, or a client header without verification.
- Every read/write of tenant-owned data is scoped by that context. Prefer enforcement in the
  data layer (row-level policies, scoped repositories, per-tenant connection) over remembering
  a `WHERE` clause. Use defence in depth: app-layer check **and** data-layer policy.
- Unique constraints and indexes on tenant-owned tables include the tenant key.
- Cache keys, search indexes, file paths, queues, rate limits and metrics carry the tenant key.
- Background jobs and webhooks carry the tenant id explicitly and re-establish context.
- Admin/support access across tenants is a separate, audited path — never a bypass flag.
- Every new tenant-owned endpoint or query gets a negative test: tenant A cannot read,
  list, update, delete or infer tenant B's data (including via ids, counts, errors, exports).
