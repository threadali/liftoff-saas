<div align="center">

# Claude Code SaaS Starter

**Turn your idea into a working SaaS in a single sitting, on enterprise-grade foundations.**

Skip the hiring and the stack debates. Describe what you want in plain words; Claude Code builds it
with security, billing and scaling already figured out.
*Starts small, grows up fast: solo → teams → enterprise. Growing pains not included.*

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Use this template](https://img.shields.io/badge/GitHub-Use%20this%20template-2ea44f?logo=github)](https://github.com/threadali/claude-code-saas-starter/generate)
[![Claude Code](https://img.shields.io/badge/Built%20for-Claude%20Code-d97757)](https://code.claude.com/docs/en/overview)

<!-- demo.gif: add docs/assets/demo.gif -->

</div>

## Why I built this

I have built 50+ SaaS businesses, studied Claude Code in depth and worked with 100+ AI developers
and automation engineers. I kept seeing the same mistakes: a stack picked in five minutes, user
accounts that could not become teams later, secrets pushed to git, and "done" with nothing run.
This template is how I avoid them. You describe your idea in plain words; Claude does the rest.

## What you get

- **It grows with you.** Start Solo (one person pays), move to Teams (workspaces, members, roles,
  invites), then Enterprise (SSO, dedicated data, data region, audit). Each step is planned, so you
  never rebuild from scratch.
- **Any stack.** Nothing is pre-chosen. Claude researches options for your product and shows them
  side by side, with monthly cost, before anything is final.
- **Fast and light.** Expert help (billing, auth, jobs, security, deploys) appears when a feature
  needs it, so Claude stays quick and focused.
- **Safety built in.** It stops leaked passwords, force-pushes, production deploys and risky
  database commands before they happen. "Done" means the checks actually ran.
- **You speak plainly.** Say what you want in everyday words; Claude restates it as a precise spec
  and waits for your yes before building.
- **Your folders grow with the project.** Nothing is created until you need it.

## What's inside

Small on purpose. A handful of files you can read in ten minutes; everything else arrives only when
a feature needs it.

<p align="center"><img src="docs/assets/structure.svg" alt="Project tree: CLAUDE.md and project.yml always loaded; .claude with skills, rules, hooks and agents; an expert skills library, templates, a helper CLI and CI that load or run on demand" width="820"></p>

## Quick start

Requirements: a Claude Pro, Max, Team or Enterprise plan, or a Console account (the free plan does not
include Claude Code); Node.js 18+; Git (Git for Windows on Windows).
Details: [official setup guide](https://code.claude.com/docs/en/setup).

<details open>
<summary><b>macOS / Linux / WSL</b></summary>

```bash
# 1. Install Claude Code (Homebrew alternative: brew install --cask claude-code)
curl -fsSL https://claude.ai/install.sh | bash

# 2. Get the template (with the GitHub CLI)
gh repo create my-saas --template threadali/claude-code-saas-starter --private --clone
# without gh:
git clone --depth 1 https://github.com/threadali/claude-code-saas-starter my-saas
cd my-saas && rm -rf .git && git init && cd ..

# 3. Start
cd my-saas
claude          # then type: kickoff
```
</details>

<details>
<summary><b>Windows PowerShell</b></summary>

```powershell
# 1. Install Claude Code (WinGet alternative: winget install Anthropic.ClaudeCode)
irm https://claude.ai/install.ps1 | iex

# 2. Get the template (with the GitHub CLI)
gh repo create my-saas --template threadali/claude-code-saas-starter --private --clone
# without gh:
git clone --depth 1 https://github.com/threadali/claude-code-saas-starter my-saas
cd my-saas; Remove-Item -Recurse -Force .git; git init; cd ..

# 3. Start
cd my-saas
claude          # then type: kickoff
```
</details>

<details>
<summary><b>Windows CMD</b></summary>

```bat
:: 1. Install Claude Code
curl -fsSL https://claude.ai/install.cmd -o install.cmd && install.cmd && del install.cmd

:: 2. Get the template (with the GitHub CLI)
gh repo create my-saas --template threadali/claude-code-saas-starter --private --clone
:: without gh:
git clone --depth 1 https://github.com/threadali/claude-code-saas-starter my-saas
cd my-saas && rmdir /s /q .git && git init && cd ..

:: 3. Start
cd my-saas
claude
:: then type: kickoff
```
</details>

<details>
<summary><b>npm (any OS)</b></summary>

```bash
# 1. Install Claude Code (Node 18+, never use sudo)
npm install -g @anthropic-ai/claude-code@latest

# 2. Get the template, no git history
npx degit threadali/claude-code-saas-starter my-saas

# 3. Start
cd my-saas
claude          # then type: kickoff
```
</details>

Claude asks one plain question first (who pays: one person, or a team or company?), then interviews you
about your idea, recommends a stack, and builds only after you approve. No terminal skills needed. It also works in the
Claude desktop app and at [claude.ai/code](https://claude.ai/code).

## From idea to launched SaaS

<p align="center"><img src="docs/assets/how-it-works.svg" alt="Five steps: your idea, kickoff, you approve the stack and costs, build feature by feature, launch with rollback; then the growth path Solo, Teams, Enterprise" width="820"></p>

1. **Discovery (about 5 minutes).** A plain-language interview ending in an honest
   proceed / pivot / stop read on the idea. "You decide" is always a valid answer.
2. **Architecture, explained first.** Accounts and data separation, data storage, billing, AI and
   hosting, each with a recommendation, an alternative and a monthly cost.
3. **Build, feature by feature.** Plan, tests first, code, check, docs.
4. **Harden and launch.** Security review, backups, monitoring, a safe staging-to-production
   release with rollback, and a launch checklist backed by evidence.

## Things you can say

| You say | Claude does |
|---|---|
| *"Make the login remember me."* | Restates it as a precise spec (long-lived session, timeouts), asks you to confirm, then builds |
| *"Charge $99/month per workspace with a 14-day trial."* | Designs plans, builds checkout and verified payment events |
| *"Each agency should only see its own clients."* | Separates customer data and adds tests proving it holds |
| *"Add Google sign-in and team invites."* | Sign-in, organisations and roles, with security tests |
| *"Use AI to summarize campaign results."* | AI feature with cost limits and human approval |
| *"Is my landing page GEO optimized?"* | Brings in the SEO/GEO plugin and audits AI-search visibility |
| *"Where are we?"* | Phase, what is done, what is missing, next step |
| *"Tidy up my docs folder."* | Reviews the layout read-only, then fixes it in small approved batches |

## Under the hood

For developers who want the mechanics (details in the [developer guide](docs/GUIDE.md)):
a lean `CLAUDE.md` plus safety rules that load only for matching files; an index of expert skills
(`skills-library/registry.json`) downloaded on demand; reviewer agents; hooks (secret guard,
dangerous-command guard, post-edit lint, session summary); an optional folder blueprint; auto-detecting
CI/CD with rollback; and the zero-dependency `kit` CLI (`node scripts/kit.mjs help`).

- [Developer guide](docs/GUIDE.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Code of conduct](CODE_OF_CONDUCT.md)

## Credits

Built by Ali Sheikh from studying Claude Code in depth, building 50+ successful SaaS businesses and working side by side with 100+ AI developers and automation engineers.

[Rank Arrow](https://rankarrow.com) · [LinkedIn](https://www.linkedin.com/in/thread-ali/) · [YouTube](https://www.youtube.com/@AliSheikhSEO) · [Facebook](https://www.facebook.com/AliSheikhSEO/)

Community skills and plugins belong to their authors and are not bundled.

**License:** [MIT](LICENSE) © 2026 Ali Sheikh (threadali)
