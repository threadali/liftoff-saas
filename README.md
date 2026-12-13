<div align="center">

# Claude Code SaaS Starter

**A Claude Code template for building a multi-tenant SaaS with AI.**
28 on-demand SaaS skills · no hard-coded stack · tenant isolation, billing, auth and CI/CD built in.

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Use this template](https://img.shields.io/badge/GitHub-Use%20this%20template-2ea44f?logo=github)](https://github.com/threadali/claude-code-saas-starter/generate)
[![Claude Code](https://img.shields.io/badge/Built%20for-Claude%20Code-d97757)](https://code.claude.com/docs/en/overview)

<!-- demo.gif: add docs/assets/demo.gif -->

</div>

## Quick start

```bash
gh repo create my-saas --template threadali/claude-code-saas-starter --private --clone
cd my-saas
claude        # then type: kickoff
```

Claude interviews you in plain words, recommends a stack, explains every choice side by side,
and builds only after you approve. No terminal skills needed. Requirements:
[Claude Code](https://code.claude.com/docs/en/overview), Node.js 18+, git. It also works in the
Claude desktop app and at [claude.ai/code](https://claude.ai/code).

## Why this template

- **No stack is hard-coded.** The stack, tenancy model and database are researched for *your*
  product, dated, and shown side by side before anything is final.
- **Small context.** 6 skills are always on; the remaining 28 are one-line index entries that download
  fresh only when a feature needs them.
- **Guardrails that run.** Hooks block secrets, force-pushes, production deploys and destructive
  SQL. Done means the checks actually ran.
- **Grows with the project.** Folders come from an optional menu, created only when needed.

## From idea to launched SaaS

1. **Discovery (about 5 minutes).** A plain-language interview ending in an honest
   PROCEED / PIVOT / KILL read on the idea. "You decide" is always a valid answer.
2. **Architecture, explained first.** Tenancy (shared, schema, database, hybrid), data stores,
   billing, AI and hosting, each with a recommendation, an alternative and a monthly cost.
3. **Build, feature by feature.** Plan, tests first, code, verification, docs. The right expert
   skill (billing, jobs, integrations, AI) downloads only when needed.
4. **Harden and launch.** Security audit, cross-tenant tests, backups, monitoring, a staging to
   production pipeline with rollback, and a launch checklist backed by evidence.

## What it covers

Multi-tenancy and isolation tests · auth, SSO, MFA, teams · roles and plan entitlements ·
subscription billing with signed webhooks · onboarding · email and notifications · integrations ·
background jobs · AI features with cost limits · admin console · feature flags · analytics · API
design, uploads, migrations · security audit and privacy · CI/CD, observability, releases ·
SEO and GEO plugins on request.

## Things you can say

| You say | Claude does |
|---|---|
| *"Charge $99/month per workspace with a 14-day trial."* | Designs plans and entitlements, builds checkout and verified webhooks |
| *"Each agency should only see its own clients."* | Enforces tenant isolation in the data layer and adds cross-tenant tests |
| *"Add Google sign-in and team invites."* | Auth, organizations and roles, with security tests |
| *"Use AI to summarize campaign results."* | AI feature with evals, per-tenant cost limits, human approval |
| *"Is my landing page GEO optimized?"* | Installs the SEO/GEO plugin and audits AI-search visibility |
| *"Where are we?"* | Phase, what is done, what is missing, next step |
| *"Tidy up my docs folder."* | Audits the layout read-only, then fixes it in small approved batches |

## What's inside

| | |
|---|---|
| **Lean `CLAUDE.md`** | About 60 lines of core rules. Detailed rules for security, tenancy, database, billing, testing and deployment load only when Claude touches matching files. |
| **28 SaaS skills + 6 always on** | Discover, foundation, build, quality, ship. Indexed in one small file, downloaded on demand. Plus 30 optional community skills and SEO/GEO plugins. |
| **3 reviewer agents** | `architect`, `security-reviewer`, `verifier`, with review modes full / lean / solo. |
| **Hooks** | Secret guard, dangerous-command guard, post-edit lint and typecheck, session-start summary. |
| **Blueprint** | Optional modules for product docs, requirements, database, tests, ops, releases and more, with numbered doc folders. |
| **CI/CD** | Auto-detecting CI from day one; staging and production deploys with rollback on demand. |
| **`kit` CLI** | Status, skills, scaffold, secrets, git hooks. Zero dependencies: `node scripts/kit.mjs help`. |

## Docs

- [Developer guide](docs/GUIDE.md): how the skills system, `kit` CLI, blueprint, CI/CD, hooks and review modes work.
- [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Code of conduct](CODE_OF_CONDUCT.md)

## Credits

Made by Ali Sheikh — [Rank Arrow](https://rankarrow.com) · [LinkedIn](https://www.linkedin.com/in/thread-ali/) · [YouTube](https://www.youtube.com/@AliSheikhSEO) · [Facebook](https://www.facebook.com/AliSheikhSEO/)

Core coding principles adapted from Andrej Karpathy's guidelines as packaged in
[multica-ai/andrej-karpathy-skills](https://github.com/multica-ai/andrej-karpathy-skills) (MIT).
Community skills and plugins belong to their authors and are not bundled.

**License:** [MIT](LICENSE) © 2026 Ali Sheikh (threadali)
