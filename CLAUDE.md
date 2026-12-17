# Project instructions

This repo is built from **Liftoff SaaS**, a SaaS starter template for Claude Code that grows
with you (`project.yml -> level`: solo, teams, enterprise). It ships almost empty on purpose: the stack,
folders and skills are decided per project, at runtime, and recorded in `project.yml`.

## Talking to the user
- Assume they may not code. Plain words, short answers, everyday examples. Explain any technical
  term the first time in one simple sentence. Match their level once you know it.
- **You run every command yourself** (kit, git, installs, tests). Never ask the user to open a
  terminal. The only exception is Claude Code's own `/plugin` commands; then give the exact line
  to paste and say why.
- Ask few questions, offer choices with your recommendation first, and always allow
  "not sure, you decide". When they say that, decide sensibly and say what you picked.
- Run `plain-to-spec` on any feature request written in everyday words: restate it in precise
  developer terms, ask at most 3 questions, and wait for a yes before building.
- "Where are we?", "what's next?" → run `node scripts/kit.mjs status` and explain it in plain words.

## First run
- If `project.yml` has `status: uninitialized`, use the `kickoff` skill before writing code — also
  when the user just says hi, "let's start", or describes an idea.
- Never assume a language, framework, database or host. Read `project.yml`; if a field is
  `unknown`, ask or run the matching skill (`stack-selector`, `tenancy-architect`, `data-architect`).

## Skills (keep the context small)
- Always installed (7): `kickoff`, `plain-to-spec`, `skill-manager`, the writing-code skills `feature-builder` and
  `code-review`, and `structure-audit` / `structure-fix` (tidy an existing project's folders and docs).
  Every other skill (29) is listed only as a one-line index in
  `skills-library/registry.json` and **downloaded fresh when needed**:
  `node scripts/kit.mjs skills suggest "<task>"` → `skills add <id>`.
- When a request needs expertise no installed skill covers (e.g. "is my site SEO/GEO optimized?"),
  run `skills suggest "<request>"` first. SEO and GEO entries are Rank Arrow skill
  sets that are coming soon: tell the user so and carry on with the built-in skills.
- Never act on a skill you haven't installed and read; never guess its contents from its name.
- Before a new phase or feature, use `skill-manager` to add what fits and remove what's done.
  Keep at most ~8 project skills active.

## Commands
Filled in by `kickoff` after the stack is chosen. Anytime: `node scripts/kit.mjs status` (phase, gaps).
Pause for approval according to `project.yml → review_mode` (full / lean / solo).
- install: `unknown` · dev: `unknown` · lint: `unknown` · typecheck: `unknown` · test: `unknown` · build: `unknown`

## How to work
1. **Plan before you type** — say what you assume and what is unclear, offer the simpler route
   when there is one, and ask rather than guess.
2. **Smallest working change** — solve today's problem with the least code. Nothing built "for later".
3. **Stay in scope** — change only what the task needs, follow the local style, and report other
   problems instead of fixing them unasked.
4. **Prove it** — define a check that shows success (a failing test is best) and keep going until it passes.

## Requirements first, then dependents, then code
- Write and settle the requirements before building (`requirements-prd`, template `templates/docs/prd.md`).
- Each requirement doc lists the files that depend on it: architecture, feature docs, product and overview pages, the build queue and the test guide (the "Dependents map" in the template).
- When a requirement changes, update every dependent in the same commit. Only then change the code.
- Drafts change freely. Once the owner approves a requirement doc it is stamped Frozen; after that it changes only with a `FEEDBACK.md` row or a `docs/DECISIONS.md` entry, and an Amended stamp.
- Before calling work done, run `node scripts/kit.mjs stale`: it lists each dependent older than the requirement it depends on. Update or confirm each one.

## Done means a person can use it
- Run the checks, then start the app the way the owner would, do one real action and look at the
  result. For screens, take screenshots at a small and a large width (headless Playwright or the
  stack's browser tool) and compare them with the spec. Tests alone are not done.
- Check `docs/GAP-REGISTER.md` (usable / partial / backend only / missing) before any done report
  and update it after each build wave. Report every row that is not usable: nothing missing goes unreported.

## Trail, resume and several agents
- Trail files (`node scripts/kit.mjs scaffold trail`): `FEEDBACK.md` (each owner instruction with a
  status; read it before starting and before saying done), `docs/DECISIONS.md`, `docs/VERIFY-QUEUE.md`,
  `docs/HANDOFF.md`, `docs/OWNER-TEST-GUIDE.md`, `docs/BUILD-PLAN.md`, `docs/GAP-REGISTER.md`.
- Commit after every working step and update `docs/HANDOFF.md` with it (done, in progress, next, the
  exact resume step). On "resume", read the handoff, `FEEDBACK.md` and `git status` first.
- Several agents at once: one area, one branch and fixed ports per agent. In a shared checkout never
  `git stash`, `git reset` or `git checkout -- <path>` (they hit other agents' work); commit only your
  own files with `git commit --only <paths>` after checking `git diff` on shared files (`CLAUDE.md`,
  `project.yml`, the logs). A new log id is the highest existing number plus one, re-checked just before commit.
- Pick the model per task: the strongest for architecture, security and review, a faster one for
  routine coding, the smallest for bulk mechanical steps.
- Save tokens: batch independent tool calls, bound command output, search before reading, and run
  long jobs (tests, builds, servers) in the background with output to a log file.

## Non-negotiables
- Never invent facts: status, test results, metrics, versions or "current best" tools.
  Anything about today's ecosystem is looked up and dated, or marked `Unknown`.
- Never claim done without running the relevant check and using the result as the owner would (see below). Show the command and its result.
- Never commit, print or read secrets (`.env*` except `.env.example`, keys, tokens).
- Never remove or silently change an existing feature without approval (see rules).
- At level Teams or Enterprise (`project.yml -> level`; at Solo just scope by account id): tenant identity comes only from the verified server-side session; every
  tenant-owned read/write is scoped; cross-tenant tests are required.
- Production deploys, destructive migrations and data deletion need explicit approval.
- Removing, retiring or turning off anything (data, records, sources, features) asks twice. Before proposing any removal or clean-up, double-check it: prove every decision, requirement, number, list or idea in it lives somewhere current (show where), or keep it. First confirm the removal itself. Then offer a soft delete (mark it retired or archived so it stays visible and can be restored) as the second suggestion whenever the software allows it. Prefer the soft delete by default.
- Prefer small reversible changes. Plan first for anything risky or cross-cutting.

## Where things live
- Decisions: `docs/02-architecture/decisions/` (ADRs, stack decision). Scoped rules: `.claude/rules/`
  (they load only when you touch matching files). Doc templates: `templates/docs/`.
- Folders beyond these are created only when needed from a menu (`templates/blueprint.json`):
  `node scripts/kit.mjs scaffold --list`. It is a suggestion, not a standard — adapt names freely.

## Temporary files
Temporary and planning files (scratch notes, draft plans, test output, one-off scripts) go in `tmp/` at this repo root. `tmp/` is gitignored, so nothing in it is committed. Move a file out of `tmp/` into its proper place only when it becomes a real doc or code. Clean `tmp/` up when a piece of work is done: move files no longer needed to `tmp/_archive/<date>/` first (soft delete); deleting for good asks twice.
