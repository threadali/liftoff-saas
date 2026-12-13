---
name: data-architect
description: Decide which data store categories a SaaS needs (relational, document, key-value, wide-column, graph, search, vector, time-series, analytical, cache), which is the system of record, how stores stay in sync, and how entities are modeled - side by side, before picking products. Use for data modeling, adding a new kind of store, retention/audit design, or when one database stops fitting a workload.
---
# Data architect

Decide **categories and responsibilities first**; products are picked afterwards by `stack-selector`
with live research. Do not name products in this step.

## Procedure
1. **List workloads** from the PRD: entities, access patterns (read/write ratio, query shapes,
   latency), volumes now and in 2 years, consistency needs, retention, residency, reporting.
2. **Default**: one transactional (relational) store is the **system of record** for tenants, users,
   billing and permissions. Compare categories with `references/store-categories.md`.
3. **Add a category only on a measurable trigger** the default cannot meet (query shape, volume,
   latency, cost). Write the trigger as a number or a test the team can run.
4. **For every extra store** record: what it holds, derived (rebuildable) or authoritative, how it
   syncs (transactional outbox or change capture; avoid dual writes), staleness allowed, tenant
   isolation method, backup and restore, who gets paged.
5. **Model the entities** with `references/modeling-patterns.md`: tenant key on every tenant-owned
   table, ids, audit fields, soft delete with a purge job, status enums in a dictionary, money,
   time, JSON use, and per-tenant uniqueness.
6. **Plan the lifecycle** in `references/lifecycle-and-governance.md`: retention, export, deletion,
   backups and restore tests, reporting copy, data dictionary.
7. **Present side by side**: workload, category, why, alternative, "only if" trigger, ops cost.
   Mark the minimum viable set for launch vs later additions.
8. **Output**: data section of `docs/02-architecture/decisions/stack-decision.md`, an ADR, and
   `project.yml -> data.stores` (`category`, `role`, `system_of_record`, `choice: pending stack-selector`).

## Questions for the user (with defaults)
- "What are the main things your customers store or create?" Default: derive entities from the PRD.
- "Do you need reports across all customers, or only per customer?" Default: per customer in the app,
  cross-customer in a read-only copy later.
- "How long must data be kept, and can customers ask for deletion?" Default: keep while subscribed plus a
  30-day grace, honour deletion requests; confirm with counsel for regulated data.
- "Will you do search over text or AI-style semantic search?" Default: start with the main database's search;
  add a dedicated search or vector store only when it fails an agreed test.

## Done when
- Each workload maps to a category with a reason, and the launch set is as small as honestly possible.
- Extra stores have sync, isolation, backup and ownership written down.
- The entity model has tenant keys, constraints, audit fields and a data dictionary entry.
- Retention, export and deletion are specified and testable.

## Load more
- `references/store-categories.md`: category table, "when to add" triggers, sync patterns, a worked decision example.
- `references/modeling-patterns.md`: keys, constraints, soft delete, audit, money, time, JSON, enums (SQL, Django, Laravel examples).
- `references/lifecycle-and-governance.md`: retention, deletion, backups, reporting copy, dictionaries, pitfalls and tests.
- Related: `tenancy-architect`, `db-migrations`, `performance-scaling`, `compliance-privacy`, `ai-features`.
