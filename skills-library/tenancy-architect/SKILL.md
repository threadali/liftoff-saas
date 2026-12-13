---
name: tenancy-architect
description: Decide whether the app needs multi-tenancy (internal tool, client portal or SaaS) and design the model (shared, schema-per-tenant, database-per-tenant or hybrid), tenant resolution and isolation enforcement, explained side by side. Use when starting a SaaS, adding enterprise/regulated customers, or when isolation, noisy neighbours, per-tenant data residency or tenant lifecycle (suspend, export, delete) come up.
---
# Tenancy architect

Tenant safety comes first in this kit: a leak between customers is the one bug you cannot apologise away.

## Terms (explain before asking the user to choose)
- **Tenant**: the customer account that owns data (an organization or workspace, not a user).
- **Pooled**: all tenants share tables, every row carries a tenant key. **Schema-per-tenant**: one
  database, one namespace each. **Silo**: one database each. **Hybrid**: pooled by default, silo for some.
- **Row-level security (RLS)**: the database itself filters rows by the current tenant.
- **Noisy neighbour**: one tenant's load slowing the others. **Tenant resolution**: mapping a request to a tenant.

## Growth level (read first)
The level in `project.yml` (solo, teams, enterprise) sets how much of this skill applies; see
`references/growth-levels.md`. **Solo**: personal accounts, but every user still gets a hidden
one-member account from day one; skip steps 3-5 below and just scope data by account id. **Teams**:
the full procedure, pooled with RLS by default. **Enterprise**: add isolation options (schema or
database per tenant), SSO/SCIM, data residency and audit. Upgrade path and migration notes are in the reference.

## Procedure
1. **Is it multi-tenant at all?** Ask: only our own company (internal tool), our clients log in
   (client portal), or other businesses sign up and pay (SaaS)?
   Internal only means single-tenant, but keep an `organization_id` on core tables anyway (cheap now,
   painful later). Client portal means tenants are clients and your staff are audited cross-tenant users.
2. **Gather drivers** (ask in plain words, 3 at a time): how many customers at launch and in 2 years;
   will a few be huge; does any contract demand dedicated storage or a data region; can one person
   belong to several customers; who runs operations.
3. **Compare side by side** using `references/model-comparison.md`; recommend one, name one alternative
   and a "switch when..." trigger. Default for most SaaS: pooled with RLS plus app-layer scoping.
4. **Design enforcement** using `references/isolation-patterns.md`: resolve the tenant once from the
   verified session, scope data in the data layer, include the tenant key in every unique index,
   cache key, file path, queue message, rate limit and metric.
5. **Design lifecycle** using `references/lifecycle-and-tests.md`: create, suspend, export, delete,
   move between pool and silo, support access.
6. **Write the tests first** (cross-tenant negatives, listed in the same file) and keep them in CI.
7. **Record**: draft an ADR (`templates/docs/adr.md`); fill `project.yml -> tenancy` only after approval.

## Questions for the user (with defaults)
- "Will businesses sign up themselves?" Default: yes means SaaS, pooled.
- "Does any customer need their data physically separate or in a named country?" Default: no; design a
  hybrid door but build pooled.
- "Can one person work for two customers with one login?" Default: yes (membership table).

## Done when
- The model, tenant-resolution method and enforcement layers are written down and approved.
- A forgotten filter fails closed (policy or scoped repository), not open.
- Negative tests exist for read, list, update, delete, id-guessing, search, export, jobs and cache.
- Support/admin cross-tenant access is a separate audited path, never a bypass flag.

## Load more
- `references/growth-levels.md`: when setting or changing the level, or planning Solo to Teams to Enterprise.
- `references/model-comparison.md`: when choosing or defending the model, or when a customer asks for isolation.
- `references/isolation-patterns.md`: when writing the enforcement code (examples for 3 stacks).
- `references/lifecycle-and-tests.md`: when designing tenant create/suspend/delete and the test suite, or reviewing a PR.
- Related skills: `auth-identity` (membership, sessions), `access-control`, `data-architect`, `db-migrations` (migrations across many tenants).
