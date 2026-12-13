<div align="center">

# Claude Code SaaS Starter

**The Claude Code starter template for building a multi-tenant SaaS with AI.**
30 on-demand SaaS skills · no hard-coded stack · tenant isolation, billing, auth and CI/CD built in.

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Use this template](https://img.shields.io/badge/GitHub-Use%20this%20template-2ea44f?logo=github)](../../generate)
[![Claude Code](https://img.shields.io/badge/Built%20for-Claude%20Code-d97757)](https://code.claude.com/docs/en/overview)
[![PRs welcome](https://img.shields.io/badge/PRs-welcome-blue.svg)](CONTRIBUTING.md)

</div>

---

**Claude Code SaaS Starter** is a lean GitHub template that turns Claude Code into a SaaS
co-founder. It takes you from idea to launch: product discovery, tech-stack selection,
multi-tenancy, database design, authentication, subscription billing, feature building, testing,
security review and deployment.

Unlike a fixed SaaS boilerplate, it **doesn't lock you into a framework**. Claude researches
today's best options for *your* SaaS, explains them side by side, recommends one, and builds with
the stack you approve.

## Quick start

```bash
# 1. Click "Use this template" on GitHub, then:
git clone https://github.com/<you>/<your-saas> && cd <your-saas>

# 2. Start Claude Code and describe your SaaS
claude
```

> **I want to build a SaaS for marketing agencies that automates client reporting. Agencies sign
> up, connect Google Sheets and their ad accounts, and their clients get AI-written weekly
> reports. $99/month per agency, 14-day free trial.**

**Requirements:** [Claude Code](https://code.claude.com/docs/en/overview) · Node.js 18+ · git.
It also works in the Claude desktop app's Code tab and at [claude.ai/code](https://claude.ai/code).

---

## From idea to launched SaaS

### 1 · Discovery (about 5 minutes)
Claude interviews you in plain language and adapts to whether you code. It covers your customers,
pricing, budget and data rules, and ends with an honest **PROCEED / PIVOT / KILL** read on the
idea, with evidence. "You decide" is always a valid answer.

### 2 · Architecture, explained before it's final
Every key decision is shown side by side, in plain terms and with technical detail:

| Decision | Recommended | Alternative | What it means for you |
|---|---|---|---|
| **Multi-tenancy** | Shared database, tenant key + row-level security | Database per tenant for enterprise clients | Cheap to run; each agency's data stays isolated |
| **Data** | One relational database as the system of record | + vector store for AI search later | Only add complexity when a feature needs it |
| **Billing** | Per-workspace subscription, trial, webhooks, entitlements | Usage-based add-on | Clear plans; limits enforced on the server |
| **AI** | Draft reports from client data, human approves | Fully automatic sending | Quality control while you build trust |
| **Hosting** | Researched for your budget and team | A lower-ops or lower-cost option | Monthly cost estimate shown up front |

*Illustrative. Real product names, versions and prices are researched live, sourced and dated
for your project, and every decision gets a review-by date.*

### 3 · Build, feature by feature
Plan → tests first → code → verification → docs. The right expert skill (billing, integrations,
background jobs, AI features…) downloads **only when that feature needs it**.

### 4 · Harden and launch
Security audit, cross-tenant isolation tests, performance checks, backups, monitoring, and a
staging → production pipeline with instant rollback, finished with a launch checklist backed by
evidence.

---

## SaaS features covered

Each item is a skill Claude loads on demand, with SaaS-specific rules and tests:

- ✅ **Multi-tenancy:** pooled, schema-per-tenant, database-per-tenant or hybrid, plus tenant
  isolation tests
- ✅ **Auth:** signup, SSO (SAML/OIDC), MFA, passkeys, invitations, organizations and teams
- ✅ **Permissions:** RBAC/ABAC, a permission matrix, plan entitlements
- ✅ **Subscription billing:** per-seat, usage-based, trials, proration, dunning, signed webhooks
- ✅ **Onboarding and activation**, trial flows, setup checklists
- ✅ **Transactional email** and in-app notifications
- ✅ **Integrations:** OAuth connections, sync jobs, outbound webhooks
- ✅ **Background jobs and queues:** idempotent, retry-safe, tenant-aware
- ✅ **AI features:** LLM integration, retrieval, evals, per-tenant cost limits
- ✅ **Admin console** with audited impersonation
- ✅ **Feature flags**, gradual rollouts, betas
- ✅ **Product analytics:** activation, MRR, churn
- ✅ **API design**, file uploads, database migrations
- ✅ **Security audit**, threat model, GDPR-style data export and deletion
- ✅ **CI/CD**, observability, releases, SEO and GEO (AI search) on request

---

## What makes it different

| | Typical SaaS boilerplate / AI starter | **Claude Code SaaS Starter** |
|---|---|---|
| Tech stack | Fixed framework; swapping means rewriting | **Researched per project**, explained side by side, dated |
| AI context | Dozens of skills and agents always loaded | **4 always on**, 30 downloaded fresh when needed |
| Skill freshness | Bundled copies go stale | Pulled from upstream on install; `skills update` refreshes |
| Multi-tenancy | Assumed one way, or skipped | Chosen with you: shared, schema, database or hybrid |
| Database | One default database | Picks data **categories** first (relational, document, graph, vector…), products after |
| Safety | Prompt instructions | **Hooks** that block secrets, force-pushes, prod deploys, destructive SQL; git pre-commit too |
| "Done" | Code written | Tests and checks actually run; independent `verifier` and `security-reviewer` agents |
| Structure | Big folder tree on day one | 20 optional modules created only when needed |
| Progress | Guesswork | `kit status`: phase, missing artifacts, next step |

---

## Things you can say

| You say | Claude does |
|---|---|
| *"Charge $99/month per workspace with a 14-day trial."* | Designs plans and entitlements, builds checkout and verified webhooks |
| *"Each agency should only see its own clients."* | Enforces tenant isolation in the data layer and adds cross-tenant tests |
| *"Add Google sign-in and team invites."* | Auth + organizations + roles, with security tests |
| *"Every Monday, email clients their report."* | Scheduled job, email templates, delivery tracking |
| *"Use AI to summarize campaign results."* | AI feature with evals, cost limits per tenant, human approval |
| *"Is my landing page GEO optimized?"* | Installs the SEO/GEO plugin and audits AI-search visibility |
| *"Where are we?"* | Phase, what's done, what's missing, next step |
| *"Is it ready to launch?"* | Runs the launch checklist and reports evidence |

---

## What's inside

| | |
|---|---|
| 🧠 **Lean `CLAUDE.md`** | About 60 lines of core rules and coding principles. Detailed rules for security, tenancy, database, billing, testing and deployment load only when Claude touches matching files. |
| 🧩 **30 SaaS skills** | Discover → foundation → build → quality → ship. Indexed in one small file and downloaded on demand. |
| 🤖 **3 reviewer agents** | `architect`, `security-reviewer`, `verifier`, with review modes **full / lean / solo**. |
| 🛡️ **Hooks** | Secret guard, dangerous-command guard, post-edit lint/typecheck, session status line. |
| 🗂️ **Blueprint** | Optional modules: product docs, requirements, database, tests, feedback, change management, feature flags, memory, prompts, ops, disaster recovery, releases. |
| 🚀 **CI/CD** | Auto-detecting CI from day one. On demand: nightly regression + security, staging/production deploys with rollback (SSH server, managed platform or serverless). |
| 🧰 **`kit` CLI** | `status`, `skills suggest/add/update/remove`, `scaffold`, `secrets`, `hooks install`. Zero dependencies. |

About 1.5k tokens of context are always loaded. Everything else arrives just in time.

---

## Docs

- **[Developer guide](docs/GUIDE.md):** skills system, `kit` CLI, blueprint, CI/CD, hooks, review
  modes, publishing your own copy.
- **[Contributing](CONTRIBUTING.md):** add or improve a SaaS skill.

If this starter helps you ship your SaaS, a ⭐ helps others find it.

---

<sub>Keywords: Claude Code SaaS starter template · SaaS boilerplate for Claude Code · Claude Code
skills · multi-tenant SaaS template · AI SaaS starter kit · Claude Code CLAUDE.md template ·
subscription billing · SaaS architecture · tenant isolation · Claude Code hooks · AI coding agent
starter.</sub>

Core coding principles adapted from Andrej Karpathy's guidelines. Community skills and plugins
belong to their authors. **License:** [MIT](LICENSE) © 2026 thread.ali
