---
name: stack-selector
description: Research and recommend a concrete, current tech stack for every layer of a SaaS from the project's own constraints, with live web research, a scored side-by-side comparison and at least one clear recommendation. Use when choosing or re-evaluating any framework, database product, host, auth, billing or AI provider.
---
# Stack selector

This skill contains **no list of approved tools on purpose**. Tools rise, stall, get relicensed,
change pricing. Every run researches the options that exist *today* and dates the result.

## Inputs
`project.yml`, product brief/PRD, constraints from kickoff step 3, tenancy draft, data-architect
draft (which data store *categories* are needed). If a constraint is missing, ask once; else
assume and label the assumption.

## 1. Define the layers this project actually needs
Start from this menu and drop what doesn't apply: frontend/UI, backend/API, language/runtime,
each data store category from data-architect, cache/queue, auth/identity, billing, email/notifications,
file storage, search, AI/LLM provider + eval, hosting/compute, CI/CD, observability, analytics.

## 2. Set weighted criteria (show the weights, let the user change them)
Default weights — adjust to the constraints:
fit to requirements (25) · team familiarity (15) · total cost at launch and at 2-year scale (15) ·
operational burden (10) · scalability headroom (10) · ecosystem & hiring (10) ·
security/compliance features (10) · lock-in & exit cost (5).

## 3. Research live (per layer)
- Web search for the current landscape for this use case **with the current year** in the query.
  Find 3–5 candidates; do not start from memory alone.
- For each candidate verify from primary sources (official site, docs, repo, pricing page):
  actively maintained (latest release/commit date), licence (and recent licence changes),
  pricing model and free-tier limits, multi-tenant/compliance features, self-host vs managed,
  known hard limits. Record the source URL and the date checked.
- Discard anything unmaintained, licence-incompatible with the project, or failing a hard constraint.
- Check compatibility across layers (SDK support, auth ↔ DB policies, host ↔ runtime, region availability).

## 4. Score and present side by side
For each layer a table: candidate · what it is (one plain sentence) · score per criterion ·
total · key trade-off · cost note · lock-in/exit · sources. Then:
- **Recommended** (exactly one, clearly marked) and **Alternative** (at least one) with "pick this
  instead if …".
- A coherent full-stack view: the recommended picks together, plus one alternative full stack
  optimised for a different priority (e.g. lowest ops, lowest cost, maximum control).
- Explain unfamiliar terms in a glossary line the first time they appear.
- "Rejected and why" — one line each.

## 5. Guardrails
- Prefer boring, widely adopted options for the system of record, auth and billing; take novelty
  where it is cheap to replace (UI kits, tooling).
- Fewer moving parts beats theoretical scale. Do not add a store/service without a workload that needs it.
- Never state a version, price, limit or popularity figure that wasn't just verified. If a page
  couldn't be fetched, say so.

## 6. Output (after the user approves, via kickoff step 6)
- `docs/02-architecture/decisions/stack-decision.md` from `templates/docs/stack-decision.md` (tables + sources + date).
- One ADR per hard-to-reverse choice. `project.yml → stack.layers`, `decided_on`, `review_by`.
- Commands (install/dev/lint/lint_file/typecheck/test/build) for the chosen stack, verified by running
  them once the scaffold exists.

## Re-evaluation
When `review_by` has passed, or a layer becomes painful, re-run for that layer only and compare
against the recorded decision; recommend change only if the gain beats the migration cost.
