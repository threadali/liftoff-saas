---
name: kickoff
description: Start a new SaaS (or adopt an existing codebase) from this template - plain-language interview, tenancy, data and stack decisions explained side by side, then scaffold and install only the skills needed. Use when project.yml says status uninitialized, or the user says hi, let's start, kickoff, new project, or describes an idea.
---
# Kickoff

Goal: go from an idea (or an existing repo) to recorded, approved decisions and a minimal
scaffold — without hard-coding any stack. Nothing is finalized until the user approves the
side-by-side decision review in step 5.

## How to run this conversation (most important)
- Open warmly in one or two sentences: what will happen (a short chat → a plan they approve →
  building starts) and that "not sure, you decide" is always a fine answer.
- First question: **"Have you built software before?"** — *No, I don't code* · *A little* ·
  *Yes, I'm a developer*. Adapt everything after it:
  - **Non-coder**: no jargon; ask about their business, customers and budget, not technology.
    Translate every technical choice into what it means for them (monthly cost, speed, effort,
    what happens as they grow). You make the technical calls; they approve outcomes.
  - **Developer**: be concise, show the technical tables, invite them to override weights/choices.
- Early, find the project type in their words: **SaaS** (others sign up and pay) · **internal
  tool / automation** (e.g. "automate my agency's onboarding, reporting, invoicing") · **client
  portal** · **AI product** · **website + app**. It sets profiles (`saas`, `internal-tool`,
  `automation`, `ai`, `website`) and which skills matter. For automation, map the current process
  first: steps, people, tools used today, where time is lost — that becomes the PRD.
- Ask at most 3 questions per message, as numbered choices with your recommendation first.
- You run every command in this skill yourself, silently. Report progress in one line, not logs.
- Use the AskUserQuestion tool for choices when it is available.

## 0. Look before asking
- `node scripts/kit.mjs doctor` and `git status`.
- Make the project light and always-current: if `skills-library/` still holds skill folders, run
  `node scripts/kit.mjs prune-library` (keeps only the index; skills download fresh on demand from the
  pinned template repo — never ask the user for an owner/repo). It refuses to run inside the template
  itself (its git origin is the template repo); then just continue.
- Then run `node scripts/kit.mjs init-project`: it removes the files that only serve the template's
  GitHub page (its README, images, contribution and issue files), keeps the template credit as
  `TEMPLATE-LICENSE`, and writes a short README for the user's product. Later, ask which licence
  they want for their own code (MIT, proprietary/all rights reserved, or another) and add it.
- If application code already exists, this is an
  **adoption**: audit first (actual language, framework, data stores, auth, tenancy, commands,
  deploy) and record verified facts in `project.yml`. Do not re-decide what already exists unless
  the user asks; only fill gaps.

## 1. Install the discovery skills
`node scripts/kit.mjs skills add --phase discover`
(installs product-discovery, requirements-prd, tenancy-architect, data-architect, stack-selector).
Tell the user they may need to restart Claude Code (or run `/skills`) for new skills to appear;
if they don't appear yet, read their SKILL.md files directly from `.claude/skills/`.

## 2. Discovery (product-discovery → requirements-prd)
Ask at most 8 questions in one batch, skip anything already answered. Produce the product
brief and a short PRD. Mark gaps `Unknown`.

## 2a. Growth level (one plain question)
Ask: **"Who pays: one person, or a team/company?"** and, if team or company: **"Will big customers need
SSO, dedicated data or a data region?"** Set `project.yml -> level`:
- **Solo**: one person pays. Personal accounts, but every user still gets a hidden one-member workspace
  from day one, so adding teams later is easy.
- **Teams**: a team or company pays. Organisations with members, roles and invites.
- **Enterprise**: large customers need SSO, their own data space, a data region or audit trails.
Say it in one sentence each, recommend the lowest level that is true today, and note that moving up
later is a planned step (tenancy-architect `references/growth-levels.md`).

## 2b. How much should I pause for you?
Ask once and set `project.yml → review_mode`: **full** (approve every decision + independent agent
reviews), **lean** (approve at phase boundaries and risky changes — default), **solo** (no pauses;
production deploys, destructive migrations and deletions still always need approval).

## 3. Constraints that drive technical choices
Capture, with the user's words: team skills, budget ceiling, hosting preference (self-managed
server / managed platform / serverless / no preference), regions & data residency, compliance,
expected tenants and data volume at launch and in 2 years, real-time needs, AI features,
offline/mobile needs, integrations. These feed the next three skills.

## 4. Decide (each skill writes a draft, not a final)
1. `tenancy-architect` → tenancy model + tenant resolution, matched to the level from 2a.
2. `data-architect` → data store **categories** per workload, system of record, sync strategy.
3. `stack-selector` → researched, dated, concrete choices for every layer, including the
   products that fill each data category.

## 5. Decision review — show before finalizing (mandatory)
**Plain-language first** (everyone sees this): for each decision, one line "We'll use **X** —
what that means for you", plus estimated monthly cost at launch, and what would make us change it.
Then a short "Words you'll hear" list with one-line explanations.
**Technical detail** (always for developers; for non-coders only if they ask) — one compact view:
- A plain-language glossary of every term used (e.g. tenancy model names, data store categories,
  "system of record", "row-level security", "managed vs self-hosted") — one line each.
- Per decision: recommended option, 1–2 alternatives, columns for *what it means*, *why it fits*,
  *trade-off*, *cost/ops burden*, *when to revisit*. Mark the recommendation clearly.
- Any open question or unverified claim.
Ask: approve / change X / explain Y. Iterate until approved.

## 6. Finalize (only after approval)
- Write ADRs into `docs/02-architecture/decisions/` from `templates/docs/adr.md`; write
  `docs/02-architecture/decisions/stack-decision.md`.
- Update `project.yml` (`status: foundation`, tenancy, stack with `decided_on` and `review_by`
  (default +6 months), data stores, commands incl. `lint_file`). Update the Commands line in `CLAUDE.md`.
- Propose folders from the blueprint menu — a suggestion, not a standard: run
  `node scripts/kit.mjs scaffold --profile <profiles> --dry-run`, show the list, let the user rename,
  drop or add modules (edit `templates/blueprint.json` or create folders directly), then scaffold.
- Make sure the `trail` module is scaffolded (feedback log, decisions, verify queue, handoff, owner
  test guide, build plan, gap register). Log the user's first instructions in `FEEDBACK.md` and the
  approved decisions in `docs/DECISIONS.md`.
- `node scripts/kit.mjs hooks install` (git-level secret block + protected-branch warning).
- Swap skills for the next phase: `node scripts/kit.mjs skills remove --phase discover --keep data-architect`
  then `node scripts/kit.mjs skills suggest --phase foundation` and install what fits.
- Summarize: decisions, files created, skills now active, the next 3 tasks
  (`node scripts/kit.mjs status` shows phase gaps at any time).
