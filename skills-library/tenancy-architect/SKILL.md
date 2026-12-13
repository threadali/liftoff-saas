---
name: tenancy-architect
description: Decide whether the app needs multi-tenancy (internal tool, client portal or SaaS) and design the model (shared, schema-per-tenant, database-per-tenant or hybrid), tenant resolution and isolation enforcement, explained side by side. Use when starting a SaaS, adding enterprise/regulated customers, or when isolation, noisy neighbours or per-tenant data residency come up.
---
# Tenancy architect

## Terms (explain these to the user before asking them to choose)
- **Tenant**: the customer account that owns data (usually an organization/workspace, not a user).
- **Pooled / shared**: all tenants share tables; each row has a tenant key; isolation is enforced by
  policies in the data layer plus app checks.
- **Schema-per-tenant**: one database, a separate schema/namespace per tenant.
- **Database-per-tenant (silo)**: each tenant gets its own database (or cluster).
- **Hybrid / tiered**: pooled by default, silo for tenants who pay or are required to be isolated.
- **Row-level security (RLS)**: the database itself filters rows by the current tenant.
- **Noisy neighbour**: one tenant's load slowing others.
- **Tenant resolution**: how a request is mapped to a tenant (subdomain, custom domain, path,
  token claim, selected workspace).

## 0. Is it multi-tenant at all?
Ask who will use it: *only our own company* (internal tool / automation) · *our clients log in too*
(client portal) · *other businesses will sign up and pay* (SaaS).
- Internal-only → **single-tenant**. Skip the model comparison, but keep an `organization` key on
  core tables if they might sell it later (cheap now, expensive to retrofit). Focus on roles.
- Client portal → tenants = clients; the agency's staff are cross-tenant users with audited access.
- SaaS → continue below.

## 1. Gather drivers
Expected tenant count (launch / 2 years), size skew (do a few tenants dominate?), compliance or
contractual isolation, data residency, per-tenant backup/restore or export, per-tenant
customization, users belonging to multiple tenants, team ops capacity, budget.

## 2. Compare side by side
Score each model for this project (High/Med/Low + one-line reason):
isolation strength · cost per tenant · ops complexity (migrations across N tenants, monitoring) ·
noisy-neighbour risk · per-tenant restore/export · residency support · onboarding speed ·
cross-tenant analytics ease · fit with the chosen data store categories.
Recommend one, give one alternative and "switch when …" triggers (e.g. a contract requiring
dedicated storage → move that tenant to silo).

## 3. Design the enforcement
- Tenant context: resolved once from verified auth into request scope; propagated to jobs,
  events, caches, logs, metrics.
- Data layer: policies or scoped connections so a forgotten filter fails closed.
- Unique keys/indexes include the tenant key. Tenant-aware rate limits and quotas.
- Membership model: user ↔ tenant with role; tenant switching; invitations; ownership transfer.
- Support/admin access: separate audited path, time-boxed, visible to the tenant if required.
- Lifecycle: create, suspend, export, delete (with retention), move between pool and silo.

## 4. Tests that must exist
Cross-tenant read/list/update/delete denial; id-guessing; search and export leakage; job
processing under the wrong tenant; cache key collision.

## Output
Draft ADR (`templates/docs/adr.md`) + `project.yml → tenancy` filled on approval.
