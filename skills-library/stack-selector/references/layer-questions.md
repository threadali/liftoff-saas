# Layer menu: questions and checks

For each layer in scope, answer the questions with sources. Candidate names come from live research,
never from this file.

| Layer | Questions that decide it | Hard limits to verify |
|---|---|---|
| Frontend / UI | App or content-heavy site? SEO needed? Offline? Team skills? Component ecosystem? | Rendering mode support, bundle cost, accessibility tooling |
| Backend / API | Monolith first? Real-time needs? Heavy background work? Typed contracts? | Concurrency model, cold starts, request size and time limits |
| Language / runtime | Who can maintain it? Libraries for payments, auth, AI? | Long-term support dates of the runtime |
| Relational store | Scale pattern, row-level security, JSON, full-text, extensions, managed backups | Connection limits, storage caps, point-in-time restore, region |
| Other stores (from `data-architect`) | Only if a measured workload needs it | Sync method, tenant isolation support, backup story |
| Cache / queue | Need durability? Delays, retries, priorities, per-tenant fairness? | Max message size, ordering guarantees, retention |
| Auth / identity | Orgs and memberships, SSO/SCIM, passkeys, session revocation | Pricing per user/connection, export of users, outage dependency |
| Billing | Merchant of record or not, tax, metering, portal, countries | Supported countries, payout regions, fees, dispute handling |
| Email / notifications | Transactional vs marketing, domain setup, webhooks for bounces | Daily limits, shared-IP reputation, region |
| File storage | Signed uploads, private by default, lifecycle rules, egress cost | Max object size, egress and request pricing, regions |
| Search | Relevance needs vs database search; typo tolerance; facets | Index size limits, tenant filtering, reindex time |
| AI / LLM | Quality on your eval set, price, latency, data retention terms, region | Context length, rate limits, content policy, deprecation schedule |
| Hosting / compute | Always-on vs serverless; regions; scaling; background workers | Execution time limits, memory, network egress, build minutes |
| CI/CD | Runs on your host; preview environments; secrets handling | Free minutes, concurrency, self-hosted runners |
| Observability | Logs, metrics, traces, error tracking, tenant labels | Retention, cost per GB, cardinality limits, PII scrubbing |
| Analytics | Product events, privacy, consent, warehouse export | Event caps, data residency, user deletion API |
| Design system / UI kit | Accessibility, theming, headless vs styled, licence | Maintenance, bundle size, framework support |

## Cross-layer compatibility checks (do these before presenting)
1. Database product supports the isolation method chosen in `tenancy-architect` (policies, schemas, per-tenant databases).
2. Auth product's organization model maps to our tenant and membership tables (or an adapter is cheap).
3. Host's runtime and time limits fit the heaviest job; long jobs need a worker environment.
4. Region: database, storage, host, AI provider and email are available in the regions customers require.
5. SDK and framework version matrix: no layer forces an unmaintained version of another.
6. Billing provider supports the countries of both the seller and the customers.
7. Costs: add up all layers at launch and at 10x; show the sum, not each item alone.
8. Lock-in: list what would hurt to leave (data formats, proprietary query language, auth user export).

## Whole-stack views to present
- **Lowest operations**: managed everything, fewest vendors, accept some lock-in.
- **Lowest cost**: fewest paid services, self-host where the team can, accept more ops.
- **Most control / portability**: open standards and open-source cores, accept more setup.
Show each as a short table (layer -> pick -> monthly cost estimate with date) and the trade-off in one
sentence. Never mark more than one as Recommended.

## Starter-kit temptation
Boilerplates and starter templates save time but import their choices. Treat them as a candidate for
the whole stack: audit maintenance, tenancy support, licence, test coverage, and whether you can remove
parts you do not need. A starter that fails tenant isolation tests is a liability, not a head start.

## Output checklist
- [ ] Every layer in scope has a decision or an explicit "not needed".
- [ ] Every number has a source and a date.
- [ ] Exit plan per layer.
- [ ] Commands verified on the scaffold.
- [ ] Review-by date set (suggest 6 months, or earlier for fast-moving layers such as AI providers).

## Worked mini-example (illustrative, no real products named)
Project: scheduling tool for small clinics, two developers, launch in 3 months, EU customers.
- Hard constraints: EU data region; invoices with VAT; email reminders; SMS optional later.
- Layers in scope: web framework, relational store, auth, billing, email, object storage, hosting, error tracking.
- Dropped for now: search, vector store, analytics warehouse, workflow engine (no workload needs them).
- Research output per layer: three candidates, fact sheet, weighted score, one recommendation, one alternative.
- Cross-layer check: region availability for each layer, billing provider supports VAT and the seller's country.
- Result file: stack decision with sources and dates, one ADR for the database and one for billing, review in 6 months.

## When the user already chose a tool
Treat it as a candidate with a head start. Run the same fact sheet. If it fails a hard constraint, say which
and show evidence; if it merely scores lower, record the gap and proceed with the owner's choice.

## When live research is unavailable
State it at the top of the output. Provide the criteria, the fact-sheet template and the questions only,
mark every pick "unverified, check before committing", and schedule the verification step in the plan.
