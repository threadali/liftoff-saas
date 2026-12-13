# Tenancy model comparison

Illustrative guidance, not a mandate. Scores are judgement calls for a typical small team; redo them
for the project's real drivers. Prices and product limits change: verify live before quoting any.

## Side by side

| Criterion | Pooled (shared tables) | Schema-per-tenant | Database-per-tenant (silo) | Hybrid |
|---|---|---|---|---|
| Isolation strength | Medium (policy-dependent) | Medium-High | High | High where needed |
| Cost per tenant | Lowest | Low-Medium | Highest | Mixed |
| Ops complexity | Lowest (one migration) | High (N migrations) | Highest (N databases, N backups) | High |
| Noisy neighbour risk | High | Medium-High | Lowest | Low for silo tenants |
| Per-tenant restore / export | Hard (filter rows) | Medium | Easy | Easy for silo |
| Data residency | Hard | Hard | Easy (place the DB) | Easy for silo |
| Onboarding speed | Instant (insert a row) | Seconds (create schema) | Minutes (provision) | Instant for pooled |
| Cross-tenant analytics | Easy | Medium | Hard (fan-out) | Medium |
| Connection pooling | Simple | Tricky with many schemas | Hard at scale | Mixed |

## Choosing by situation
- Fewer than a few thousand tenants, mostly similar size, no special contracts: **pooled + RLS**.
- A handful of very large or regulated customers among many small ones: **hybrid**, pooled default.
- Dozens of enterprise tenants, each with strict contracts, high price per tenant: **silo**.
- Heavy per-tenant customisation of the schema: avoid; use a settings table or JSON fields instead.
  Per-tenant schema drift is the main reason schema-per-tenant projects get expensive.

## "Switch when" triggers (write the ones that fit into the ADR)
- A signed contract requires dedicated storage or a named region: move that tenant to a silo.
- One tenant uses more than a set share (for example 30%) of database load: move it out, or add
  per-tenant concurrency limits first.
- Tenant count passes what one database comfortably holds (measure; do not guess): shard pooled tenants
  by tenant key into several databases.

## The cost of moving later
Pooled to silo is a data-copy per tenant plus routing change: doable if every table already has the
tenant key and no cross-tenant foreign keys exist. Silo to pooled is far harder (id collisions).
So: keep the tenant key on every tenant-owned row from day one, even when you plan silos.
Also avoid auto-increment ids exposed across tenants; use random or time-ordered ids so rows can be merged.

## Routing layer (needed for silo and hybrid)
A small lookup: `tenant_id -> {database url, region, tier}` stored in a control database that holds no
customer content. The request flow is session -> tenant id -> lookup -> connection. Cache the lookup
with a short expiry and invalidate on move. Never let the client send the database or region.

## Tenant resolution options
| Method | Pros | Cons |
|---|---|---|
| Subdomain (`acme.app.com`) | Nice for customers, easy cookie scope | Wildcard DNS and TLS; verify the host belongs to a tenant |
| Custom domain | Branding | Domain verification, certificate issuance, takeover risks |
| Path (`/t/acme/...`) | Simplest | Easy to forge: must match session membership |
| Token claim / selected workspace | Safest source | Needs a switcher UI; re-verify membership server-side |
Rule: whatever the method, the result is only a *hint*. Confirm that the signed-in user has a
membership in that tenant before using it.

## Questions to settle in the ADR
1. Who may belong to more than one tenant, and how is the active one chosen?
2. What is the tenant's lifecycle state set (trial, active, past_due, suspended, deleted)?
3. Where does tenant-less data live (users, plans, feature catalog)? Keep it in a clearly named global area.
4. Which tables are global on purpose? List them; everything else must have the tenant key.
5. What is the per-tenant noisy-neighbour defence (rate limits, job concurrency, query timeouts)?

## Anti-patterns
- "We will add tenant_id later." It touches every table, index, cache key and test.
- One schema per tenant created at runtime without a migration runner that tracks versions.
- A tenant id read from a request header or body "because the frontend knows it".
- Global unique constraints on tenant-owned natural keys (email, slug, invoice number) without the tenant key.
- A superuser database role used by the app: RLS is bypassed silently. The app role must not own tables.
- Treating "organization" and "user" as the same row, which makes multi-membership impossible.

## Worked example (illustrative numbers, replace with the project's own)
A B2B tool expects 300 customers in two years, five of them large, one asking for an EU-only copy.
- Default: pooled, RLS on, composite tenant keys. Cost: one database, one migration run.
- Door for the EU customer: routing table with a `tier` and `region` column from day one; the first
  silo is provisioned by hand when the contract is signed, not before.
- Noisy-neighbour defence at launch: per-tenant job concurrency, statement timeout, API rate limit.
- Review date: when tenant count doubles or the first silo request arrives.

## ADR skeleton (paste into `templates/docs/adr.md` flow)
```
Status: Proposed        Date: <today>
Context: who the tenants are, expected counts, contract constraints, team size
Decision: pooled with RLS (or other), resolution = session claim + membership check
Options considered: the table above, one line each
Consequences: migrations run once; per-tenant restore is a scripted export; silo door = routing table
Switch triggers: <the measurable ones from this file>
Review by: <date>
```

## Plain-words explanation for a non-technical owner
"Imagine an office building. Pooled is one open-plan floor where each company has locked cabinets:
cheapest, and safe if the locks are good. Schema-per-tenant is a separate room per company in the same
building. Silo is a separate building per company: the most private and the most expensive to run. We
start with locked cabinets and keep the option to give a big customer their own room later."
