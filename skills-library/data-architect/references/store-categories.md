# Store categories, triggers and sync

## Category table
| Category | Good at | Weak at | Pick when the workload... | Typical trigger to add it |
|---|---|---|---|---|
| Relational (OLTP) | integrity, joins, transactions, constraints | huge write fan-out, schemaless data | has money, permissions, relationships, invariants | always the default |
| Document | flexible nested records, per-entity reads | cross-entity transactions, joins | is entity-shaped with varying fields | relational JSON columns proved awkward |
| Key-value | very fast get/set by key | querying by anything else | sessions, flags, counters, idempotency keys, rate limits | latency or ephemeral data in the main DB |
| Wide-column | massive write throughput, partitioned scale | ad-hoc queries, joins | append-heavy, known partition key | write volume beyond what the main DB sustains |
| Graph | multi-hop traversal | bulk aggregates | "who is connected to whom, N hops" often | recursive SQL became unmaintainable |
| Search | full text, ranking, facets, typo tolerance | being the source of truth | relevance search over text | database search fails relevance or speed tests |
| Vector | similarity over embeddings | exact filtering alone | semantic search, retrieval for AI | AI retrieval needed and the main DB's vector support is insufficient |
| Time-series | high-rate timestamped metrics, rollups | relational updates | events/metrics with retention | metrics volume swamps the main DB |
| Analytical (warehouse) | big scans, aggregates | row-level transactional writes | reporting, BI, cross-tenant analytics | reports slow down the app |
| Cache | cutting latency and load | durability | repeats expensive reads | measured hot reads |
| Object storage | big files, cheap durability | queries | files, exports, backups | any user file (see `file-storage`) |
Many stores span categories (a relational database with JSON, full-text or vector support). **Prefer
one store that covers several needs well enough** over adding a store per need; revisit when a trigger fires.

## Trigger examples (write them as measurements)
- "The list endpoint p95 exceeds 300 ms at 50k rows per tenant even with the right index."
- "Search relevance test set: fewer than 8 of 10 expected results in the top 3."
- "Nightly report takes longer than 20 minutes or slows the app (replica lag above N seconds)."
- "More than N events per second sustained for the audit stream."
Add the number to the ADR so "we need X" is falsifiable.

## Sync patterns (one authoritative source, the others derived)
| Pattern | How | Risk |
|---|---|---|
| Transactional outbox | Write the business row and an `outbox` row in one transaction; a worker publishes and the consumer updates the other store | Needs a relay job and idempotent consumers |
| Change data capture | Stream database changes to consumers | Operational complexity; schema evolution care |
| Periodic rebuild | Full or incremental reindex from the source | Staleness window; cost on large data |
| Dual write (app writes to both) | Simple code | Drifts on any partial failure: avoid |
Rules: the system of record wins; derived stores can always be rebuilt; each derived record carries the
tenant key and a source version; define allowed staleness and show it in the UI where relevant.

```sql
-- Outbox example (relational), illustrative
CREATE TABLE outbox (id uuid PRIMARY KEY, tenant_id uuid NOT NULL, topic text NOT NULL,
  payload jsonb NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), published_at timestamptz);
-- inside the business transaction: INSERT INTO outbox ...; a worker polls published_at IS NULL, publishes, then sets it.
```

## Tenant isolation per store
| Store | Typical method |
|---|---|
| Relational | row policies, scoped repositories, composite keys (`tenancy-architect`) |
| Key-value / cache | key prefix with tenant id; never reuse keys across tenants |
| Search / vector | mandatory server-built tenant filter, or index per tenant when tenants are few and large |
| Warehouse | tenant column plus row access policies, restricted roles |
| Object storage | prefix per tenant, authorization before signed links |

## Worked example (illustrative)
A project-management SaaS with comments, files, a search box, activity feed and an AI summary feature.
Launch set: one relational store (system of record, includes full-text search and JSON for custom fields),
object storage (files), a small cache or the same database for sessions. Deferred: dedicated search
(trigger: relevance test fails), vector store (trigger: AI retrieval over more than N documents per tenant
after trying the relational option), warehouse (trigger: first cross-tenant analytics request).
Result: three components at launch, with named triggers for the rest.

## Anti-patterns
- Choosing a store because a blog post said it scales, before any workload exists.
- Storing authoritative data in a cache, or in a search index.
- Two stores each believing they are the source for the same field.
- A document store for money or permissions without a plan for integrity.
- Letting analytics queries run on the primary during peak hours.
