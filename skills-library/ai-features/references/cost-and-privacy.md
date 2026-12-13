# Cost, limits and privacy

Read at steps 7-8. Prices and retention terms change: verify live, as of 2026-12-13, from the provider's own pages.

## Metering
Record per call: tenant id, user id (pseudonymous), task, model, prompt version, tokens in/out/cached, latency, outcome, estimated cost in integer minor units with currency. Store in a usage table; aggregate per tenant per day. Do not store raw content in the usage table.

## Budget design, side by side
| Model | How it works | Pros | Cons |
|---|---|---|---|
| Included allowance per plan | N credits per month | Simple to sell | Heavy users hit limits |
| Pay as you go (usage billed) | Meter to billing | Fair, cost-linked | Bill shock; needs alerts |
| Hybrid: allowance + overage | Both | Predictable and fair | Most to explain |
| Hard daily cap per tenant | Protects you | Prevents runaway cost | Frustrates peaks |
Enforce through entitlements (`billing-subscriptions`): check before the call, stop with a friendly message, notify the tenant admin at 80 and 100 percent. Unit of account should be something users understand (documents, minutes, credits) mapped to tokens internally.

## Controls
- Max input size, max output tokens, max steps per agent run, per-request timeout.
- Rate limits per tenant and per user; stricter for anonymous or trial accounts.
- Abuse detection: spikes, repeated identical calls, automated signups; trial accounts get low caps.
- Caching of repeatable work within a tenant.
- Use smaller models for easy tasks (routing); document the rule and test it with evals.
- Global monthly ceiling with an alert and a kill switch (`feature-flags`).

## Privacy
- Tell users, in plain words, which features send data to which provider and what is sent.
- Choose provider terms deliberately: retention period, training use, region, subprocessors, deletion; keep a dated summary in `docs/05-security/data-protection.md`.
- Opt-out: tenant-level setting that disables AI features or switches to a no-retention configuration where offered.
- Minimize: send the fields needed, mask identifiers, drop attachments not needed.
- Redact before logging; short retention for AI logs.
- Deletion and export cover prompts, outputs, embeddings and caches stored by you.
- Sensitive categories (health, children, financial): get legal review before enabling.
- Disclose AI-generated content where users or recipients could be misled.
Not legal advice; involve a lawyer for contracts and regulated data.

## Incident handling
Scenarios: model outputs harmful text, leaks data, provider outage, cost spike, injection exploited. For each: detect signal, kill switch step, who is told, tenant notification rule, evidence to keep. Put in `ops/runbooks/`.

## Example snippets (illustrative)
Budget check pseudocode:
```
used = usage.sum(tenant, month)
if used + estimate > entitlement.ai_budget: raise BudgetExceeded
```
Usage row: `usage(tenant_id, day, task, model, tokens_in, tokens_out, cost_minor, currency, calls)`.
Dashboard: cost per tenant vs revenue per tenant, to see unprofitable accounts early.

## Test checklist
- [ ] Tenant A's usage never counts against tenant B's budget.
- [ ] Hard stop works at the limit and message is clear; admin gets notified.
- [ ] Budget enforced in background jobs and API alike.
- [ ] Opt-out tenant triggers zero provider calls (assert with the fake).
- [ ] Deletion removes stored prompts, outputs, embeddings for that tenant.
- [ ] Logs contain no raw personal data or secrets.
- [ ] Usage totals reconcile with provider invoice within an agreed tolerance (monthly check).

## Pitfalls
- Unlimited free trial with AI: easiest way to burn money.
- Counting cost only after the call, allowing overshoot in parallel requests; reserve budget first.
- Money in floats.
- Forgetting embeddings and caches in deletion.
- Marketing "private" while the provider retains data; match words to contract.
