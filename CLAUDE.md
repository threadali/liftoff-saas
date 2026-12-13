# Project instructions

This repo is built from **Claude Code SaaS Starter**. It ships almost empty on purpose: the stack,
folders and skills are decided per project, at runtime, and recorded in `project.yml`.

## Talking to the user
- Assume they may not code. Plain words, short answers, everyday examples. Explain any technical
  term the first time in one simple sentence. Match their level once you know it.
- **You run every command yourself** (kit, git, installs, tests). Never ask the user to open a
  terminal. The only exception is Claude Code's own `/plugin` commands; then give the exact line
  to paste and say why.
- Ask few questions, offer choices with your recommendation first, and always allow
  "not sure, you decide". When they say that, decide sensibly and say what you picked.
- "Where are we?", "what's next?" → run `node scripts/kit.mjs status` and explain it in plain words.

## First run
- If `project.yml` has `status: uninitialized`, use the `kickoff` skill before writing code — also
  when the user just says hi, "let's start", or describes an idea.
- Never assume a language, framework, database or host. Read `project.yml`; if a field is
  `unknown`, ask or run the matching skill (`stack-selector`, `tenancy-architect`, `data-architect`).

## Skills (keep the context small)
- Always installed (6): `kickoff`, `skill-manager`, the writing-code skills `feature-builder` and
  `code-review`, and `structure-audit` / `structure-fix` (tidy an existing project's folders and docs).
  Every other skill (28) is listed only as a one-line index in
  `skills-library/registry.json` and **downloaded fresh when needed**:
  `node scripts/kit.mjs skills suggest "<task>"` → `skills add <id>`.
- When a request needs expertise no installed skill covers (e.g. "is my site SEO/GEO optimized?"),
  run `skills suggest "<request>"` first. Plugin entries (SEO, GEO) install inside Claude Code:
  show the user the `/plugin` commands that `skills add <id>` prints and wait for them.
- Never act on a skill you haven't installed and read; never guess its contents from its name.
- Before a new phase or feature, use `skill-manager` to add what fits and remove what's done.
  Keep at most ~8 project skills active.

## Commands
Filled in by `kickoff` after the stack is chosen. Anytime: `node scripts/kit.mjs status` (phase, gaps).
Pause for approval according to `project.yml → review_mode` (full / lean / solo).
- install: `unknown` · dev: `unknown` · lint: `unknown` · typecheck: `unknown` · test: `unknown` · build: `unknown`

## How to work (core principles, after Andrej Karpathy's guidelines)
1. **Think before coding** — state assumptions, name ambiguity and trade-offs, suggest the simpler
   option when there is one, ask when unsure instead of guessing.
2. **Simplicity first** — the least code that solves today's problem. No speculative features,
   abstractions or config "for later".
3. **Surgical changes** — touch only what the task needs, match the surrounding style, mention
   unrelated problems instead of fixing them uninvited.
4. **Goal-driven** — turn the task into checkable success criteria (ideally a failing test), then
   loop until they pass.

## Non-negotiables
- Never invent facts: status, test results, metrics, versions or "current best" tools.
  Anything about today's ecosystem is looked up and dated, or marked `Unknown`.
- Never claim done without running the relevant check. Show the command and its result.
- Never commit, print or read secrets (`.env*` except `.env.example`, keys, tokens).
- Never remove or silently change an existing feature without approval (see rules).
- Multi-tenant: tenant identity comes only from the verified server-side session; every
  tenant-owned read/write is scoped; cross-tenant tests are required.
- Production deploys, destructive migrations and data deletion need explicit approval.
- Prefer small reversible changes. Plan first for anything risky or cross-cutting.

## Where things live
- Decisions: `docs/02-architecture/decisions/` (ADRs, stack decision). Scoped rules: `.claude/rules/`
  (they load only when you touch matching files). Doc templates: `templates/docs/`.
- Folders beyond these are created only when needed from a menu (`templates/blueprint.json`):
  `node scripts/kit.mjs scaffold --list`. It is a suggestion, not a standard — adapt names freely.
