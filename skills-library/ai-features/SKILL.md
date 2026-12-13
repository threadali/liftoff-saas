---
name: ai-features
description: Build LLM features into a SaaS safely - provider abstraction, prompt versioning, retrieval with tenant isolation, evaluations, guardrails against prompt injection, per-tenant cost metering and privacy. Use for any chat, agent, generation, summarization, extraction or semantic-search feature.
---
# AI features

Principle: model output is untrusted input; customer data never crosses tenants; quality is measured,
not felt; cost is metered per tenant.

## Procedure
1. **Define the job** - one sentence, the user, the cost of a wrong answer (annoying, costly, harmful),
   and whether a human reviews. Decision point: if a wrong answer is harmful and no human reviews,
   narrow the job or add a review step. Consider a non-AI solution first.
2. **Build the eval set before tuning** - 20-100 realistic cases with expected results and
   pass lines. See `references/evals-and-quality.md`.
3. **Pick provider and model** - `stack-selector` with live research (capability, price, latency,
   retention terms, region). Verify live, as of 2026-12-13. Hide behind one internal interface;
   see `references/architecture-and-providers.md`.
4. **Prompts as files** - versioned, reviewed, with variables; log prompt version, model and
   settings with every call (not the raw customer content unless needed and allowed).
5. **Retrieval, if needed** - tenant filter mandatory on every query; never mix tenants in one
   context window. See `references/retrieval-and-tenant-safety.md`.
6. **Guardrails** - validate structured output with a schema; authorize tool calls like user
   actions; treat documents and web content as hostile; limit tools to least privilege; add
   human approval for risky actions.
7. **Cost and limits** - meter tokens per tenant, budget per plan tied to entitlements, per-tenant
   rate limits, timeouts, retries with caps, caching where valid, streaming for latency.
8. **Privacy** - tell users what goes to a provider; honour opt-outs; no training on customer data
   unless contract and consent allow; record provider as a subprocessor (`compliance-privacy`).
9. **Operate** - evals in CI for prompt or model changes; dashboards for quality, latency, cost;
   kill switch via `feature-flags`; fallback when the provider is down.
10. **User-facing text** - AI-generated text shown to customers passes the `content-writing` checklist (or a small lint for its banned patterns) before it ships.

## Questions to ask the user (max 3 if you must stop)
- What is the one task and what happens if the AI is wrong? (changes review step; default: human reviews before anything is sent or saved)
- May customer content be sent to an outside AI provider? (changes provider and contract; default: yes with disclosure and opt-out)
- Monthly spend cap per customer? (changes limits; default: a small fixed allowance per plan, hard stop with a friendly message)

## Done when
- Eval set exists and the feature meets its pass lines on a fresh run.
- Prompt version, model and tenant are logged; spend per tenant visible.
- Cross-tenant tests pass for retrieval, caches, logs and tool calls.
- Injection tests pass (hostile document cannot trigger tools or leak data).
- Kill switch, timeout, fallback and budget limit tested.
- Disclosure text, opt-out and subprocessor entry exist.

## Load more
- `references/architecture-and-providers.md` - provider interface, prompt files, caching, streaming, side-by-side designs.
- `references/retrieval-and-tenant-safety.md` - retrieval options, tenant isolation, injection defence, tests.
- `references/evals-and-quality.md` - eval design, grading, CI, regression of prompts.
- `references/cost-and-privacy.md` - metering, budgets, privacy, incident handling.
