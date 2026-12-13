---
name: ai-features
description: Build LLM/AI features into a SaaS - provider abstraction, prompt versioning, retrieval, evaluations, guardrails, per-tenant cost metering and data isolation. Use for any chat, agent, generation, summarization or semantic search feature.
---
# AI features

1. Define the job, success criteria and failure cost. Build an eval set (20–100 real-ish cases)
   **before** tuning prompts.
2. Provider/model: pick via `stack-selector` with live research (capability, price, latency, data
   retention terms, region). Wrap behind one internal interface so models can change.
3. Prompts as versioned files; log prompt version + model with every call.
4. Retrieval: per-tenant indexes or mandatory tenant filter on every vector/search query;
   never mix tenants in one context window.
5. Guardrails: treat model output as untrusted input; tool calls authorized like user actions;
   defend against prompt injection from user content/docs; structured output validated by schema.
6. Cost: meter tokens per tenant; budgets/limits tied to entitlements; cache where valid; stream.
7. Privacy: tell users what is sent to providers; respect opt-outs; no training on customer data
   unless contractually allowed.
8. Run evals in CI on prompt/model changes; track quality, latency and cost over time.
