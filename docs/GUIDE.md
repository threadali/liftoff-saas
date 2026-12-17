# Liftoff SaaS developer guide (Claude Code Starter Template)

> New here and don't code? Start with the [README](../README.md) instead.

**A SaaS starter template for Claude Code that grows with you, from solo to teams to enterprise.**
It picks no stack for you and brings in expert help only when a feature needs it. It walks you
through the stack, account and database decisions and shows the options side by side before
anything is final. Multi-tenancy arrives with the Teams and Enterprise stages. Solo keeps one hidden
account per user, so you can grow into it without a rewrite.

The sections below are the technical reference.

> Template, not a framework. No application code, no hard-coded stack, no 200 empty folders.
> Your project starts small and grows only into the parts it needs.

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

Install steps for every device (macOS, Linux, Windows PowerShell, CMD, npm) are in the
[README](../README.md#quick-start). In short: install Claude Code, create `my-saas` from the template,
`cd my-saas`, run `claude`, type `kickoff`.

### A. Starting a new SaaS from it

```bash
gh repo create my-saas --template threadali/liftoff-saas --private --clone
cd my-saas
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
missing per phase, and the next step. Each Claude session also opens with a one-line session-start summary.

### B. Adopting an existing codebase

Run `kickoff` anyway. If it finds code, it **audits first** and records what already exists
(language, stores, auth, tenancy, commands, deploy). It only fills gaps and never re-decides what's
already built unless you ask.

To bring an existing project's folders and docs in line with the numbered layout, use
`structure-audit` (read-only report with a proposed `git mv` per row) and then `structure-fix`
(applies the approved rows in small batches, keeps history, repairs links, commits per batch).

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

Always on (7): **`plain-to-spec`** (everyday words to a precise spec), **`kickoff`**, **`skill-manager`**, the writing-code pair **`feature-builder`** and
**`code-review`**, and the tidy-up pair **`structure-audit`** and **`structure-fix`**. The core working principles (plan before you type,
smallest working change, stay in scope, prove it) are in `CLAUDE.md`.

The remaining 29 download on demand, by phase:

| Phase | Skills |
|---|---|
| **Discover** | `product-discovery` · `requirements-prd` · `tenancy-architect` · `data-architect` · `stack-selector` |
| **Foundation** | `auth-identity` · `access-control` · `api-design` · `db-migrations` · `ui-design-system` · `onboarding-flows` |
| **Build** | `billing-subscriptions` · `background-jobs` · `notifications` · `file-storage` · `integrations-webhooks` · `admin-console` · `feature-flags` · `ai-features` · `content-writing` · `product-analytics` |
| **Quality** | `test-strategy` · `regression-guard` · `security-audit` · `performance-scaling` |
| **Ship & operate** | `ci-cd-deploy` · `observability` · `compliance-privacy` · `release-docs` |

All 29 live in `skills-library/` in the template repo, which is the source that
installs download from. For when to add or remove skills, see `.claude/skills/skill-manager/SKILL.md`;
the full list with descriptions is `node scripts/kit.mjs skills list`. Keep **8 or fewer** project
skills active; the CLI warns above that.

### Rank Arrow skill sets: SEO and AI search (coming soon)

Two skill sets from Rank Arrow will cover search work. They are not published yet, so asking for
them today gets a plain "coming soon" and the built-in skills carry on.

| Ask something like… | Skill set | Repo |
|---|---|---|
| "audit my SEO", "why don't we rank?", "fix our sitemap or schema" | `seo`, Page One SEO | [threadali/page-one-seo-claude-skills](https://github.com/threadali/page-one-seo-claude-skills) |
| "is my site GEO optimized?", "will ChatGPT or Perplexity cite us?" | `geo`, Answerable AEO | [threadali/answerable-aeo-claude-skills](https://github.com/threadali/answerable-aeo-claude-skills) |

---

## Requirements first, then everything that depends on them

A project needs solid requirements before any code. Settle them first, using the PRD template in `templates/docs/prd.md`. Each requirement doc carries a short dependents map: architecture, feature docs, product and overview pages, the build queue and the test guide.

When a requirement changes, every dependent is updated in the same commit, and only then does the code follow. Before work is called done, a staleness check lists any dependent that is older than the requirement it depends on, so nothing is left describing last week's plan.

## How a build works here

Every project built from this template moves through the same steps, so nothing is built on a guess.

1. **Draft.** Each requirement doc starts as a draft. Anything can change freely while it is a draft.
2. **Review, then freeze.** You read it and say yes. The doc is then stamped as frozen. Frozen means the doc is the agreed plan. It cannot be edited quietly.
3. **Changing a frozen doc needs a reason.** Add a feedback row or a decision entry that says why, and add an amended stamp to the doc. Without a logged reason, the change does not happen.
4. **Dependents move together.** Each requirement lists the docs that depend on it, such as architecture, feature docs, the build queue and the test guide. They are updated in the same change as the requirement.
5. **Then code.** Building starts only when the requirements it relies on are frozen.
6. **Staleness check.** Before anything is called done, `node scripts/kit.mjs stale` lists every dependent that is older than the requirement it follows (it reads the "Dependents map" table of each doc and compares last-commit dates).
7. **Done means usable.** Checks pass, then Claude starts the app the way you would, does one real action and screenshots each screen at a small and a large width. Tests alone never count as done.
8. **Gap register.** `docs/GAP-REGISTER.md` marks every requirement as usable, partial, backend only or missing. It is checked before any "done" report and re-run after each build wave, and `kit status` counts what is still open.

A project built here keeps a short trail, created with `node scripts/kit.mjs scaffold trail` (part of every main profile):
- **Feedback log** (`FEEDBACK.md`): every instruction you give, with a status, so you never say a thing twice.
- **Decisions log** (`docs/DECISIONS.md`): each choice made for you, with the reason, so it can be reviewed later.
- **Verify queue** (`docs/VERIFY-QUEUE.md`): things that need a real account or a later check from you.
- **Handoff file** (`docs/HANDOFF.md`): where the work stands and the exact step to resume, so a new session picks up cleanly.
- **Owner test guide** (`docs/OWNER-TEST-GUIDE.md`): the start command, address, test login and what to try.
- **Build plan** (`docs/BUILD-PLAN.md`): the milestones in order.
- **Gap register** (`docs/GAP-REGISTER.md`): built versus spec, row by row.

### Several agents at once

One area, one branch and fixed ports per agent. In a shared checkout no agent runs `git stash`,
`git reset` or `git checkout -- <path>`, because those touch other agents' work. Each commits only
its own files (`git commit --only <paths>`) after checking the diff of shared files such as
`CLAUDE.md`, `project.yml` and the logs. New log ids take the highest existing number plus one,
re-checked just before the commit.

---

## Folder structure: a menu that grows with the project

The full structure (product docs, technical docs, planning, database, tests, benchmarks, data
pipelines, feature flags, memory, prompts, scripts, CI/CD,
infrastructure, ops, disaster recovery, releases) lives in
[`templates/blueprint.json`](../templates/blueprint.json). **Nothing in it is created until a project
needs it, and nothing in it is a standard.** Rename paths, skip modules or add your own.
Doc folders are numbered so they sort in reading order: `docs/01-requirements`,
`02-architecture` (ADRs in `02-architecture/decisions/`), `03-features`, `04-api`, `05-security`,
`06-integrations`, `07-operations`; and `product/01-overview` to `07-stakeholders`.

```bash
node scripts/kit.mjs scaffold --list                    # modules + profiles
node scripts/kit.mjs scaffold --profile saas --dry-run  # preview, then run without --dry-run
node scripts/kit.mjs scaffold memory prompts data       # pick modules individually
```

| Profile | Modules |
|---|---|
| `saas` | trail · product · docs · database · tests · feature-management · releases · memory |
| `ai` / `data` | prompts / data (raw → processing → output; contents git-ignored) |
| `enterprise` | disaster-recovery · ops |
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
so changing the stack means changing config, not editing workflows. The workflow and deploy-script
files ship inside the `ci-cd-deploy` skill (`skills-library/ci-cd-deploy/`) and are copied in by `scaffold`.

## `kit` CLI (zero dependencies, Node 18+)

Run `node scripts/kit.mjs help` for every command. Downloads use the pinned upstream
(`skills-library/registry.json` → `upstream`, or the `KIT_UPSTREAM` environment variable). `prune-library`
deletes local copies only after a test download succeeds, and refuses to run inside the template
itself. If the network is down and a local copy exists, the CLI falls back to it and says so.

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
| `bash-guard` | `rm -rf /`, force-push, pushing to main (also a bare `git push` while on main), `cat .env`, production deploy/migrate, `DROP`/`TRUNCATE`, `curl \| sh`. It checks the command itself, not quoted text or file paths |
| `post-edit-check` | runs the single-file lint + typecheck from `project.yml` after each edit, feeding failures back to Claude |
| `SessionStart` | one-line session-start summary: phase, review mode, skills, missing documents |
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
| `CLAUDE.md` + `security.md` rule | ~2.2k tokens |
| 7 skill names + descriptions | ~450 tokens |
| Path-scoped rules, other skills, templates | **0** until needed |

---

## Contributing

Open an issue before anything bigger than a typo. Keep skills short (instructions and decision rules, not tutorials) and keep always-loaded text (`CLAUDE.md`, rules without `paths`) small, since it costs tokens in every session. Maintainer steps are in the section below. In a project built from the template, anything touching auth, billing, tenancy or data access gets a security review, and removing existing behaviour needs an approved change request.

## Credits

Built by Ali Sheikh from studying Claude Code in depth, building 50+ successful SaaS businesses and working side by side with 100+ AI developers and automation engineers.

[Rank Arrow](https://rankarrow.com) · [LinkedIn](https://www.linkedin.com/in/thread-ali/) · [YouTube](https://www.youtube.com/@AliSheikhSEO) · [Facebook](https://www.facebook.com/AliSheikhSEO/)


## License

[MIT](../LICENSE) © 2026 Ali Sheikh (threadali)

## Maintainers

Only for people improving the template itself (not for projects created from it). The template
checkout contains a `.template-root` marker so `prune-library` can never delete its skill sources.

- **Add a skill:** create `skills-library/<id>/SKILL.md` (frontmatter `name` = folder name, a one-line
  `description` saying what and when), add a registry entry (`phase`, `tags`, `triggers`), then run
  `node scripts/kit.mjs registry sync` and `node scripts/kit.mjs doctor`.
- **Always-on skills** live in `.claude/skills/` (7 today) and are listed in `CORE` in `scripts/kit.mjs`.
  Everything else lives only in `skills-library/`, so the counts stay "7 always on + 29 on demand".
- **Skills source:** pinned in `skills-library/registry.json` (`upstream`, `ref`); `KIT_UPSTREAM` overrides it.
- **Hooks:** after changing `.claude/hooks/*.mjs`, run `node scripts/test-hooks.mjs` and add a case for the change (a blocked call exits 2). CI runs it on Linux, Windows and macOS.
- **Doc paths:** the numbered folders are defined in `templates/blueprint.json`; update skills, rules and
  templates in the same commit when a path changes.
- **Releases:** tag and publish through your usual GitHub flow.
