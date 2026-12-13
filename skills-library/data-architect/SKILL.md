---
name: data-architect
description: Decide which data store categories a SaaS needs (relational, document, key-value, wide-column, graph, search, vector, time-series, analytical, cache), which one is the system of record, and how they stay in sync - side by side, before picking products. Use for data modeling, adding a new kind of store, or when one database stops fitting a workload.
---
# Data architect

Decide **categories and responsibilities first**; concrete products are picked afterwards by
`stack-selector` with live research. Do not name products in this step.

## Categories (one-line meanings to show the user)
| Category | Good at | Weak at | Pick when the workload… |
|---|---|---|---|
| Relational (transactional / OLTP) | integrity, joins, transactions, constraints | huge write fan-out, schemaless data | has money, permissions, relationships, invariants |
| Document | flexible nested records, per-entity reads | cross-entity transactions/joins | is entity-shaped with varying fields, read by id |
| Key-value | very fast get/set by key | querying by anything else | is sessions, flags, counters, idempotency keys |
| Wide-column | massive write throughput, partitioned scale | ad-hoc queries, joins | is append-heavy, queried by a known partition key |
| Graph | multi-hop relationship traversal | bulk aggregates | asks "who is connected to whom, N hops away" often |
| Search | full-text, ranking, facets, fuzzy match | being the source of truth | needs relevance search over text |
| Vector | similarity search over embeddings | exact filtering at scale (alone) | powers semantic search / retrieval for AI |
| Time-series | high-rate timestamped metrics, rollups | relational updates | is events/metrics over time with retention |
| Analytical (OLAP / warehouse) | big scans and aggregates | row-level transactional writes | is reporting, BI, cross-tenant analytics |
| Cache | cutting latency/load | durability | repeats expensive reads |

Many modern stores span categories (e.g. a relational DB with JSON, full-text or vector support).
**Prefer one store that covers several needs well enough** over adding a store per need.

## Process
1. List workloads from the PRD: entities, access patterns (read/write ratio, query shapes, latency),
   volumes now and in 2 years, consistency needs, retention, residency.
2. Default: one transactional store is the **system of record** for core business data
   (tenants, users, billing, permissions).
3. Add another category only when a workload hits a trigger the default can't meet — state the
   trigger in measurable terms for this project (query pattern, volume, latency, cost).
4. For each extra store: what data it holds, whether it is derived (rebuildable) or authoritative,
   how it syncs (transactional outbox, change data capture, dual-write is discouraged), staleness
   allowed, tenant isolation method, backup/restore.
5. Present side by side: workload → category → why → alternative → "only if" trigger → ops cost.
   Mark the minimum viable set (what to run at launch) vs later additions.

## Modeling rules
Tenant key on every tenant-owned record; ids not guessable where exposed; soft-delete only with a
purge job; audit fields; enums documented in a data dictionary; migration-first changes.

## Output
Draft section for `docs/02-architecture/decisions/stack-decision.md` (data part) + ADR; `project.yml → data.stores`
with `category`, `role`, `system_of_record`, `choice: pending stack-selector`.
