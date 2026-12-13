# Claude Code SaaS Starter — Developer guide

> New here and don't code? Start with the [README](../README.md) instead.

**A lean GitHub template for building multi-tenant SaaS with Claude Code.**
It picks no stack for you. It ships an index of 30 SaaS skills that download only when a task
needs them. And it walks you through the tech-stack, tenancy and database decisions, explaining
the options side by side before anything is final.

> Template, not a framework. No application code, no hard-coded stack, no 200 empty folders.
> Your project starts small and grows only into the parts it needs.

---

## Why this template exists

| Problem with most AI starters | What this template does |
|---|---|
| A fixed stack (often years out of date) | **No stack is hard-coded.** `stack-selector` searches the web for what's current, scores options against *your* constraints, dates every claim and recommends at least one option plus an alternative. |
| Dozens of skills always loaded, so Claude is slower and confused | Only **4 skills** are always on. The other 30 sit in a one-line-per-skill **index**, and each is **downloaded fresh** when a task calls for it. |
| Bundled skill copies go stale | Skills are pulled from the upstream repo on install (`skills update` re-pulls them), so you get the latest version. |
| "Pick a database" without explaining anything | `tenancy-architect` and `data-architect` explain the models and store categories in plain language, side by side, and suggest polyglot setups only when a workload justifies one. |
| Rules that rely on the model remembering | **Hooks** block secrets, `.env` writes, force-pushes, production deploys and destructive SQL, and run checks after each edit. |
| A huge CLAUDE.md eats tokens every session | `CLAUDE.md` is about 60 lines. Detailed rules are **path-scoped** and load only when Claude touches matching files. |

---

## How it works

```
 you: "kickoff"                                  project.yml  ← single source of truth
      │                                               ▲
      ▼                                               │ written only after you approve
 ┌──────────┐   ┌───────────────────┐   ┌────────────────────────────────────┐
 │ kickoff  │──▶│ discovery skills  │──▶│ Decision review (side by side)     │
 │ (always) │   │ downloaded on     │   │ glossary · recommended · alternative│
 └──────────┘   │ demand            │   │ · trade-offs · cost · revisit-when  │
                └───────────────────┘   └────────────────────────────────────┘
                                                      │ approve
                                                      ▼
            scaffold only the modules you need · drop discovery skills · add the next phase's
```

**Skill lifecycle:** `index (registry.json) → suggest → add (downloads latest) → use → remove`.
Claude chooses from the index only, and never acts on a skill it hasn't installed and read.
That keeps it from guessing between near-duplicate options.

---

## Quick start

### A. Publishing the template (one time, repo owner)

1. Push this folder to a **public** GitHub repo, e.g. `<owner>/claude-code-saas-starter`.
2. Make it easy to find (GitHub ranks on name, description, topics and README):
   - **Description:** `Claude Code starter template for building multi-tenant SaaS with AI: 30 on-demand SaaS skills, no hard-coded stack, tenant isolation, billing, auth, guardrails and CI/CD.`
   - **Topics:** `claude-code` `claude-code-skills` `saas` `saas-starter` `saas-boilerplate` `saas-template` `starter-template` `multi-tenant` `multitenancy` `ai-agents` `claude` `anthropic` `boilerplate` `template-repository` `ai-coding`
   - **Social preview:** Settings → General → Social preview (a 1280×640 image with the name + tagline).
   - **Website:** link a short demo or the docs if you have one.
3. GitHub → **Settings → General → Template repository** ✔. That's it: projects created with
   "Use this template" detect this repo as their skills source automatically (GitHub records the
   template). Optional: pin it explicitly with `node scripts/kit.mjs set-upstream <owner>/claude-code-saas-starter`.

### B. Starting a new SaaS from it

```bash
# On GitHub: "Use this template" → create your repo, then:
git clone https://github.com/<you>/<your-saas> && cd <your-saas>
node scripts/kit.mjs doctor          # Node 18+ is the only requirement
claude                               # open Claude Code
> kickoff
```

`kickoff` will:
1. Prune the local skill library down to the index (the project stays light).
2. Install the 5 discovery skills, ask up to 8 product questions and give an idea-validation
   verdict (PROCEED / PIVOT / KILL, with evidence).
3. Ask how often to pause for your approval: **full**, **lean** (default) or **solo**. This is
   stored as `review_mode`.
4. Capture constraints: team skills, budget, hosting preference, regions, compliance, scale, AI
   needs.
5. Draft the **tenancy model**, then the **data store categories**, then the **concrete stack**,
   researched live and dated.
6. Show the **decision review**: a glossary of every term, then for each decision the recommended
   option, alternatives, why, trade-offs, cost and when to revisit.
7. After you approve: write ADRs and `stack-decision.md`, fill `project.yml`, propose folders from
   the blueprint menu (dry run first; you rename or drop anything), install git hooks, and swap in
   the next phase's skills.

At any time, `node scripts/kit.mjs status` shows the current phase, which documents exist or are
missing per phase, and the next step. Each Claude session also opens with a one-line status.

### C. Adopting an existing codebase

Run `kickoff` anyway. If it finds code, it **audits first** and records what already exists
(language, stores, auth, tenancy, commands, deploy). It only fills gaps and never re-decides what's
already built unless you ask.

---

## Stack, tenancy and database decisions

Nothing below is a fixed rule or a fixed product list. These are the decision frameworks the
skills apply each time, with fresh research.

**Tenancy (`tenancy-architect`)** compares pooled/shared, schema-per-tenant, database-per-tenant
and hybrid/tiered on isolation, cost per tenant, ops complexity, noisy-neighbour risk, per-tenant
restore and residency. It recommends one model and names the triggers for moving a tenant to
another (e.g. an enterprise contract that requires dedicated storage).

**Data (`data-architect`)** decides **categories before products**: relational/transactional,
document, key-value, wide-column, graph, search, vector, time-series, analytical and cache. Its
rules:
- One transactional store is the **system of record** for tenants, users, billing and permissions.
- Add another store only when a workload hits a stated, measurable trigger.
- Prefer one store that covers several needs well enough over one store per need.
- Each extra store declares: authoritative or derived, sync method (outbox / change data
  capture), allowed staleness, tenant isolation, backup.

**Stack (`stack-selector`)** works through every layer you need (frontend, backend, each data
category, auth, billing, email, storage, search, AI, hosting, CI, observability, analytics):
- **Live web research** (3–5 candidates per layer), verified from primary sources: maintenance,
  licence, pricing, limits.
- Weighted scoring you can adjust: fit 25 · team 15 · cost 15 · ops 10 · scale 10 · ecosystem 10
  · security 10 · lock-in 5.
- **One clear recommendation + at least one alternative** per layer, a recommended full stack and
  an alternative full stack tuned for a different priority (lowest ops, lowest cost, most control).
- Every version, price and limit carries a source and date. Decisions get a `review_by` date, and
  `kit doctor` reminds you when it has passed.

---

## The skills

Always on (4): **`kickoff`**, **`skill-manager`**, and the writing-code pair
**`feature-builder`** and **`code-review`**. The core coding principles (think before coding,
simplicity first, surgical changes, goal-driven execution) are in `CLAUDE.md`.

The other 28 download on demand, by phase:

| Phase | Skills |
|---|---|
| **Discover** | `product-discovery` · `requirements-prd` · `tenancy-architect` · `data-architect` · `stack-selector` |
| **Foundation** | `auth-identity` · `access-control` · `api-design` · `db-migrations` · `ui-design-system` · `onboarding-flows` |
| **Build** | `feature-builder`★ · `billing-subscriptions` · `background-jobs` · `notifications` · `file-storage` · `integrations-webhooks` · `admin-console` · `feature-flags` · `ai-features` · `product-analytics` |
| **Quality** | `test-strategy` · `regression-guard` · `code-review`★ · `security-audit` · `performance-scaling` |
| **Ship & operate** | `ci-cd-deploy` · `observability` · `compliance-privacy` · `release-docs` |

★ preinstalled. All 30 live in `skills-library/` in the template repo, which is the source that
installs download from.

**When to swap skills** (`skill-manager` handles this):

| Moment | Action |
|---|---|
| Project start | `skills add --phase discover` |
| Decisions approved | drop discovery skills, `skills suggest --phase foundation` |
| New feature | `skills suggest "<feature>"` → add 1–3 that match |
| Before release | add `test-strategy`, `security-audit`, `ci-cd-deploy`, `release-docs` |
| After launch | keep `observability` + `regression-guard` + whatever the current work needs |
| SEO / GEO question (web projects) | `skills add seo` / `skills add geo` (plugin) |

Keep **8 or fewer** project skills active. The CLI warns above that.

### Plugins on demand: SEO and GEO

Some capabilities are full plugins with scripts, agents and Python dependencies, so they can't be
copied in as a file. The index lists them under `plugins`, and they install **only when asked for**:

| Ask something like… | Installs | Then runs |
|---|---|---|
| "audit my SEO", "why don't we rank?", "fix our sitemap / schema / Core Web Vitals" | `seo` → [AgriciDaniel/claude-seo](https://github.com/AgriciDaniel/claude-seo) (MIT) | `/seo audit <url>` |
| "is my site GEO optimized?", "make my site GEO optimized", "will ChatGPT / Perplexity cite us?" | `geo` → same plugin, AI-search module | `/seo geo <url>` |

`node scripts/kit.mjs skills add geo` prints the three `/plugin` commands to run inside Claude
Code. The plugin's own setup needs Python 3.11+ and installs a headless Chromium. Uninstall with
`/plugin` when the work is done.

### Optional community skills

`node scripts/kit.mjs skills external [--row code|research|tokens|design|writing] [--fit high]`
lists the 30 community skills from *The Skill Plan* (Dec 2026), each rated for SaaS fit. They are
**not vetted** by this template. Before suggesting one, Claude checks the live repo (activity,
licence, what its SKILL.md runs), prefers a built-in skill where one covers the need, and asks you
before installing.

---

## Folder structure: a menu that grows with the project

The full structure (product docs, technical docs, planning, database, tests, benchmarks, data
pipelines, feedback, change management, feature flags, memory, prompts, scripts, CI/CD,
infrastructure, ops, disaster recovery, releases, artifacts) lives in
[`templates/blueprint.json`](../templates/blueprint.json). **Nothing in it is created until a project
needs it, and nothing in it is a standard.** Rename paths, skip modules or add your own.

```bash
node scripts/kit.mjs scaffold --list                    # 20 modules + profiles
node scripts/kit.mjs scaffold --profile saas --dry-run  # preview, then run without --dry-run
node scripts/kit.mjs scaffold memory prompts data       # pick modules individually
```

| Profile | Modules |
|---|---|
| `saas` | product · docs · database · tests · feature-management · releases · memory |
| `ai` / `data` | prompts / data (raw → processing → output; contents git-ignored) |
| `enterprise` | change-management · feedback · disaster-recovery · ops |
| `launch` | pipeline-quality · ops · disaster-recovery · benchmarks |
| `vps` | pipeline-ssh |
| `full` | everything except the deploy pipeline (pick that per host) |

### CI/CD

| Layer | What you get | When |
|---|---|---|
| **CI** (`.github/workflows/ci.yml`, active) | template health + secret scan, then auto-detected Node / Python / PHP / Go lint, typecheck, test, build | from day one |
| **`pipeline-quality`** | nightly full regression + dependency audit + history secret scan; PR dependency review | before launch |
| **`pipeline-ssh`** | reusable SSH deploy · staging on green `main` · production on tag/manual behind a protected environment · release directories + atomic symlink + on-server health check with auto-rollback · smoke tests · `deploy` / `rollback` / `health-check` / `backup` scripts | self-managed server chosen |
| **Managed / serverless** | `ci-cd-deploy` keeps the same structure and swaps the SSH step for the platform's current official action | platform chosen |

The pipelines read their commands from `project.yml` (`node scripts/kit.mjs get commands.build`),
so changing the stack means changing config, not editing workflows. Docker is an optional module.

## `kit` CLI (zero dependencies, Node 18+)

```bash
node scripts/kit.mjs status [--brief]               # phase, artifacts present/missing, next step
node scripts/kit.mjs doctor                         # template health
node scripts/kit.mjs hooks install                  # git pre-commit secret block + pre-push warning
node scripts/kit.mjs get commands.build             # read project.yml (used by CI)
node scripts/kit.mjs skills list [--phase P] [--installed]
node scripts/kit.mjs skills suggest "add seat-based billing"
node scripts/kit.mjs skills add <id...> | --phase P # downloads latest from upstream
node scripts/kit.mjs skills update [id...]          # refresh installed skills
node scripts/kit.mjs skills remove <id...> | --phase P [--keep a,b]
node scripts/kit.mjs skills external --row design
node scripts/kit.mjs scaffold --list | <module...> | --profile saas,ai [--dry-run]
node scripts/kit.mjs secrets [--staged|--history]   # scan files, staged changes or history
node scripts/kit.mjs set-upstream <owner/repo> [--ref main]
node scripts/kit.mjs prune-library                  # keep only the skill index
node scripts/kit.mjs registry sync                  # template maintainers: refresh the index
```

Downloads use the pinned upstream (`registry.json → upstream` / `KIT_UPSTREAM`) or, if none, the
template this repo was created from (read from GitHub and then pinned) — never a project's own stale
copy. `prune-library` deletes local copies only after a test download succeeds. If the network is
down and a local copy exists, the CLI falls back to it and says so.

---

## What's in the repo

```
.
├── CLAUDE.md                  lean, always-loaded instructions + core coding principles
├── project.yml                every decision (or `unknown`) — the single source of truth
├── .claude/
│   ├── settings.json          hooks + deny reading real .env files and keys
│   ├── hooks/                 secret-guard · bash-guard · post-edit-check (Node, no deps)
│   ├── rules/                 security (always) · tenancy · database · billing · testing ·
│   │                          deployment · documentation · feature-preservation (path-scoped)
│   ├── agents/                architect (opus) · security-reviewer (opus) · verifier (sonnet)
│   └── skills/                kickoff · skill-manager · feature-builder · code-review
├── skills-library/            registry.json (index: 30 skills + SEO/GEO plugins) + skill sources
├── templates/
│   ├── blueprint.json         the folder menu: 20 modules, profiles, phase gates
│   ├── docs/                  ADR, stack decision, PRD, brief, pricing, QA plan, threat model,
│   │                          launch checklist, deploy profile, runbook, …
│   └── cicd/                  deploy/nightly/security/smoke workflows + deploy scripts (inactive until scaffolded)
├── scripts/kit.mjs            the CLI
├── docs/decisions/            ADRs and stack-decision.md land here
└── .github/                   stack-agnostic CI, PR + issue templates
```

Everything else is created on demand from the blueprint menu (see *Folder structure*).

---

## Guardrails built in

**Rules (load when relevant)**
- Tenant identity comes only from the verified session.
- Every tenant-owned query is scoped, with data-layer enforcement as defence in depth.
- Cross-tenant negative tests are required.
- Webhook signatures are verified on the raw body, with idempotent handlers.
- Prices and entitlements are decided server-side.
- Migrations follow expand → migrate → contract.
- Features are never removed without an approved change request.

**Hooks (deterministic):**

| Hook | Blocks / does |
|---|---|
| `secret-guard` | writing keys, tokens, credentialed URLs; writing real `.env` files |
| `bash-guard` | `rm -rf /`, force-push, pushing to main, `cat .env`, production deploy/migrate, `DROP`/`TRUNCATE`, `curl \| sh` |
| `post-edit-check` | runs the single-file lint + typecheck from `project.yml` after each edit, feeding failures back to Claude |
| `SessionStart` | one-line status: phase, review mode, skills, missing documents |
| git `pre-commit` / `pre-push` (`kit hooks install`) | blocks secrets even when committing outside Claude; warns before pushing to main |

**Review modes** (`project.yml → review_mode`):
- **full**: every plan is approved and independent agents review each feature.
- **lean**: approval at phase boundaries and for risky changes (auth, billing, data model, tenancy,
  removals).
- **solo**: no pauses.

Production deploys, destructive migrations and deletions always need a human.

**Truth rules:** no invented status, metrics, test results or "current best" tools. Anything
about today's ecosystem gets looked up and dated, or marked `Unknown`.

**CI:** template health + secret scan, then auto-detected Node / Python / PHP / Go checks.
`ci-cd-deploy` tightens it to your stack. It supports self-managed servers over SSH (release
directories + atomic symlink + rollback; Docker optional), managed platforms and serverless.

---

## Token budget

| Always loaded | Approx. |
|---|---|
| `CLAUDE.md` + `security.md` rule | ~1.3k tokens |
| 4 skill names + descriptions | ~250 tokens |
| Path-scoped rules, other skills, templates | **0** until needed |

---

## Contributing

See [CONTRIBUTING.md](../CONTRIBUTING.md). To add a skill: create `skills-library/<id>/SKILL.md`, add
a registry entry (phase, tags, triggers), then run `kit registry sync` and `kit doctor`.

## Credits

- Core coding principles adapted from **Andrej Karpathy's guidelines** as packaged in
  [multica-ai/andrej-karpathy-skills](https://github.com/multica-ai/andrej-karpathy-skills) (MIT).
- Ideas from [Claude-Code-SaaS-Studio](https://github.com/evgenii-studitskikh/Claude-Code-SaaS-Studio),
  the Rank Arrow project framework, and *The Skill Plan* community list.
- Community skills belong to their authors and are not bundled.

## License

[MIT](../LICENSE) © 2026 thread.ali
