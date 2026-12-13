---
name: stack-selector
description: Research and recommend a concrete, current tech stack for every layer of a SaaS from the project's own constraints, with live web research, a weighted side-by-side comparison, dated sources and one clear recommendation. Use when choosing or re-evaluating any framework, database product, host, auth, billing, email, storage, queue or AI provider.
---
# Stack selector

This skill holds **no approved-tools list on purpose**. Tools rise, stall, change licences and prices.
Every run researches what exists today, cites sources and dates the result.

## Procedure
1. **Inputs**: `project.yml`, PRD, kickoff constraints, tenancy draft, data-architect draft (store
   categories). If a constraint is missing, ask once, else assume and label it.
2. **Layers**: start from the menu in `references/layer-questions.md`, drop what does not apply.
3. **Weights**: show defaults and let the user change them: fit to requirements 25, team familiarity 15,
   cost at launch and at 2 years 15, ops burden 10, scalability headroom 10, ecosystem and hiring 10,
   security/compliance 10, lock-in and exit cost 5.
4. **Research live per layer** with the method in `references/research-method.md`: search with the
   current year, find 3-5 candidates, verify each on primary sources (site, docs, repo, pricing page),
   record URL and date. Discard unmaintained, licence-incompatible or constraint-failing options.
5. **Check cross-layer fit** (SDK support, auth with database policies, host with runtime, region).
6. **Present side by side** (table per layer): candidate, plain-sentence description, scores, total, main
   trade-off, cost note, exit cost, sources. Mark exactly one **Recommended**, at least one
   **Alternative** with "pick this instead if...", a whole-stack view for a second priority (lowest
   ops, lowest cost, most control) and "Rejected and why".
7. **Guardrails**: boring, widely used options for the system of record, auth and billing; novelty only
   where cheap to replace; fewer moving parts beats theoretical scale; no store or service without a
   workload that needs it; never state a version, price, limit or popularity number that was not just
   verified. If a page failed to load, say so and use another source.
8. **Output after approval** (kickoff step 6): `docs/02-architecture/decisions/stack-decision.md` from
   `templates/docs/stack-decision.md`; one ADR per hard-to-reverse choice; `project.yml -> stack.layers`,
   `decided_on`, `review_by`; commands (install, dev, lint, typecheck, test, build) verified by running them.

## Questions for the user (with defaults)
- "Who will maintain this: you, a freelancer, a team?" Default: assume one or two developers, favour a
  popular framework with strong docs and hiring pool.
- "Monthly budget for hosting and services at launch?" Default: lowest-cost managed options, no
  self-run servers.
- "Any must-use or must-avoid technology, country, or compliance rule?" Default: none.
- "Is speed to launch or long-term control more important?" Default: speed to launch, with exit paths recorded.

## Done when
- Each layer has one recommendation, an alternative, sources with dates, and an exit note.
- The user has approved in plain words; assumptions are labelled; `review_by` is set.
- Hard-to-reverse picks have ADRs; install and run commands work on the scaffold.

## Re-evaluation
When `review_by` passes or a layer hurts, rerun that layer only and compare with the recorded
decision; recommend change only if the gain beats the migration cost.

## Load more
- `references/research-method.md`: how to search, verify, score, cite and avoid stale or promotional sources; scoring sheet and decision record format.
- `references/layer-questions.md`: per-layer questions, hard limits to check and cross-layer compatibility checks.
- `references/explain-to-owner.md`: translating choices for non-technical owners; cost forecasting and exit plans.
- Related: `data-architect` (categories first), `tenancy-architect`, `billing-subscriptions`, `ai-features`.
