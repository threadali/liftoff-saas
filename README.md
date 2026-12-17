<div align="center">

# Liftoff SaaS · Claude Code Starter Template

### Describe your SaaS in plain words. Claude Code builds it on foundations that hold up.

Security, billing and scaling are already thought through, so you can start solo and grow into teams and enterprise.<br>
Growing pains not included.

[![License MIT](https://img.shields.io/badge/License-MIT-2ea44f.svg)](LICENSE) [![Use this template](https://img.shields.io/badge/GitHub-Use%20this%20template-2ea44f?logo=github&logoColor=white)](https://github.com/threadali/liftoff-saas/generate) [![Built for Claude Code](https://img.shields.io/badge/Built%20for-Claude%20Code-d97757)](https://code.claude.com/docs/en/overview)

<!-- demo.gif: add docs/assets/demo.gif -->

</div>

## Quick start

<img src="https://cdn.simpleicons.org/apple/808080" height="16" alt="Apple logo"> <img src="https://cdn.simpleicons.org/linux/808080" height="16" alt="Linux logo"> **macOS, Linux and WSL**

```bash
curl -fsSL https://claude.ai/install.sh | bash
gh repo create my-saas --template threadali/liftoff-saas --private --clone
cd my-saas && claude
```

When Claude opens, type `kickoff`. That is the whole setup.

You need a paid Claude plan or a Console account, Node.js 18 or newer, and Git. The [official setup guide](https://code.claude.com/docs/en/setup) has the full details.

<details>
<summary><img src="docs/assets/windows.svg" height="16" alt="Windows logo"> <b>Windows PowerShell</b></summary>

```powershell
irm https://claude.ai/install.ps1 | iex
gh repo create my-saas --template threadali/liftoff-saas --private --clone
cd my-saas; claude
```
</details>

<details>
<summary><img src="docs/assets/windows.svg" height="16" alt="Windows logo"> <b>Windows CMD</b></summary>

```bat
curl -fsSL https://claude.ai/install.cmd -o install.cmd && install.cmd && del install.cmd
gh repo create my-saas --template threadali/liftoff-saas --private --clone
cd my-saas && claude
```
</details>

<details>
<summary><img src="https://cdn.simpleicons.org/npm/cb3837" height="16" alt="npm logo"> <b>npm, any system</b></summary>

```bash
npm install -g @anthropic-ai/claude-code@latest
npx degit threadali/liftoff-saas my-saas
cd my-saas && claude
```

Install with your own user and never with `sudo`. The `degit` step copies the files without any git history.
</details>

<details>
<summary><img src="https://cdn.simpleicons.org/git/f05032" height="16" alt="Git logo"> <b>No GitHub CLI</b></summary>

```bash
git clone --depth 1 https://github.com/threadali/liftoff-saas my-saas
cd my-saas && rm -rf .git && git init
claude
```

On Windows PowerShell, swap the middle line for `cd my-saas; Remove-Item -Recurse -Force .git; git init`.
</details>

<details>
<summary><img src="https://cdn.simpleicons.org/apple/808080" height="16" alt="Apple logo"> <b>Homebrew or WinGet instead of the install script</b></summary>

```bash
brew install --cask claude-code
```

```powershell
winget install Anthropic.ClaudeCode
```
</details>

Claude then asks one plain question (does one person pay, or a team or company?) and interviews you about your idea. It recommends a stack, explains the cost, and builds only after you say yes. No terminal skills needed. It also runs in the Claude desktop app and at [claude.ai/code](https://claude.ai/code).

## What you get

- A project that starts small and grows with you. Solo is where one person pays. Teams adds workspaces, members, roles and invites. Enterprise adds SSO, dedicated data, a data region and audit. Every step is planned in advance, so you never rebuild from scratch.
- No stack picked for you. Claude researches the options for your product and lays them side by side with a monthly cost before anything is final.
- Expert help that shows up only when a feature needs it. Billing, auth, jobs, security and deploys each have a skill, which keeps Claude quick and focused the rest of the time.
- Safety built in. Leaked passwords, force pushes, production deploys and risky database commands get stopped before they happen, and "done" means the checks actually ran.
- Done means you can use it. Claude starts the app, tries it the way you would and keeps a list of anything still missing, so a gap never hides behind passing tests.
- Nothing said twice. Every instruction you give is written down with its status, and a handoff file lets a new session pick up exactly where the last one stopped.
- A plain-language front door. Say what you want in everyday words, and Claude restates it as a precise spec and waits for your yes.
- Folders that appear when you need them and not before.

## What's inside

Liftoff SaaS is a Claude Code starter template that stays small on purpose. A handful of files you can read in ten minutes, with everything else arriving only when a feature needs it.

<p align="center"><img src="docs/assets/structure.svg" alt="Project tree showing CLAUDE.md and project.yml always loaded, a .claude folder with skills, rules, hooks and agents, and an expert skills library, templates, a helper CLI and CI that load or run on demand" width="820"></p>

## From idea to launch

<p align="center"><img src="docs/assets/how-it-works.svg" alt="Five steps from your idea to kickoff, your approval of the stack and costs, feature by feature building, and a launch with rollback, followed by the growth path from Solo to Teams to Enterprise" width="820"></p>

1. Discovery takes about five minutes. A plain interview ends with an honest verdict on your idea, either go, rethink or stop. "You decide" is always a fine answer.
2. Architecture comes next, explained before it is chosen. Accounts and data separation, storage, billing, AI and hosting each get a recommendation, an alternative and a monthly cost.
3. Building happens one feature at a time with a plan, tests first, code, checks and docs.
4. Launch brings a security review, backups, monitoring, a staged release with rollback and a checklist backed by evidence.

## Things you can say

<p align="center"><img src="docs/assets/plain-to-spec.svg" alt="You say make the login remember me. Claude restates it as a precise spec about session length, idle timeout and a default checkbox. You decide whether to build it, change a line or start over" width="820"></p>

| You say | Claude does |
|---|---|
| *"Make the login remember me."* | Turns it into a precise spec (long sessions, timeouts), asks you to confirm, then builds |
| *"Charge $99/month per workspace with a 14-day trial."* | Designs the plans, builds checkout and verified payment events |
| *"Each agency should only see its own clients."* | Separates customer data and adds tests that prove it holds |
| *"Add Google sign-in and team invites."* | Builds sign-in, organisations and roles, with security tests |
| *"Use AI to summarize campaign results."* | Adds the AI feature with cost limits and a human check |
| *"Is my landing page GEO optimized?"* | Points you to the Rank Arrow SEO and AI search skill sets (coming soon) and uses the built-in skills meanwhile |
| *"Where are we?"* | Tells you the phase, what is done, what is missing and the next step |
| *"Tidy up my docs folder."* | Reviews the layout read-only, then fixes it in small batches you approve |
| *"Write the welcome email."* | Writes it in your product's voice, then checks it for filler and AI tells |

## Safety that stays out of the way

<p align="center"><img src="docs/assets/safety.svg" alt="Stopped before it happens are leaked keys, writes to real env files, force pushes, pushes to main, production deploys without checks and DROP TABLE. Normal work such as editing code, tests, local servers, branches, staging deploys and reviewed migrations flows through" width="820"></p>

Guards sit at the edges, so everyday work stays fast. The words your product shows to customers are guarded too. A writing skill and a path rule keep generated copy specific and human, with no stock phrases and no dash-heavy rhythm.

## Why I built this

I have built more than 50 SaaS businesses, studied Claude Code in depth and worked with over 100 AI developers and automation engineers. The same mistakes kept showing up. Stacks chosen in five minutes. User accounts that could never become teams. Secrets pushed to git. Features called done that nobody had run.

This template is how I avoid all of that. You bring the idea in plain words, and Claude handles the rest.

## Under the hood

For developers who want the mechanics, the [developer guide](docs/GUIDE.md) has them. In short, a lean `CLAUDE.md` plus safety rules that load only for matching files. An index of expert skills (`skills-library/registry.json`) fetched on demand. Reviewer agents and hooks for secrets, dangerous commands, post-edit lint and a status line at session start. An optional folder blueprint, CI/CD that detects your setup and can roll back, and a zero-dependency `kit` CLI you can explore with `node scripts/kit.mjs help`.

[Developer guide](docs/GUIDE.md), including how a build works here (draft, freeze, change reasons, staleness check).

## Contributing

Ideas and fixes are welcome. Open an issue before anything bigger than a typo, keep skills short, and be kind to everyone here (we follow the [Contributor Covenant](https://www.contributor-covenant.org/version/2/1/code_of_conduct/)). Found a security problem? Please report it privately through [GitHub security advisories](https://github.com/threadali/liftoff-saas/security/advisories/new) instead of an open issue.

## Credits

Built by Ali Sheikh, from deep study of Claude Code, more than 50 SaaS launches and daily work with over 100 AI developers and automation engineers.

[Rank Arrow](https://rankarrow.com) · [LinkedIn](https://www.linkedin.com/in/thread-ali/) · [YouTube](https://www.youtube.com/@AliSheikhSEO) · [Facebook](https://www.facebook.com/AliSheikhSEO/)

MIT licensed, see [LICENSE](LICENSE). Copyright 2026 Ali Sheikh (threadali).
