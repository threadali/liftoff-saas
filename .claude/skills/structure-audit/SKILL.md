---
name: structure-audit
description: Read-only audit of an existing project's folders and docs against this template's standard (numbered docs layout, blueprint modules, root files). Reports what is present, missing, misplaced, duplicated or has stale links, with a proposed git mv for each, and changes nothing. Use when adopting an existing codebase, when docs feel messy, or before structure-fix. Source - https://github.com/threadali/liftoff-saas
---
# Structure audit (read-only)

Goal: show how far the project's layout is from the template standard, and what moving would
fix it. **Change nothing.** No moves, no edits, no commits. Output a report and stop.

## The standard to compare against
- `templates/blueprint.json` (or the installed copy): modules, their folders and starter files.
- Numbered docs layout: `docs/01-requirements`, `02-architecture` (ADRs in `02-architecture/decisions/`),
  `03-features`, `04-api`, `05-security`, `06-integrations`, `07-operations`;
  `product/01-overview` ... `07-stakeholders`.
- Root files: `README.md`, `CLAUDE.md`, `project.yml`, `LICENSE` (plus `CHANGELOG.md` and `CONTRIBUTING.md` only once other people use or contribute to the project).

## Only modules the project needs
Never expect every module. Decide which apply from what exists (a CLI tool needs no `product/`
folder; an internal tool needs no billing docs). List modules you judged "not needed" and why
in one line each. Missing means "the project needs it and it has none", not "the template has it".

## Map other layouts, do not fight them
Projects often use other names. Map them to the closest standard folder and propose the move:
a `features` or `specs` folder under docs -> `docs/03-features/`; `DECISIONS.md` or an `adr` folder ->
`docs/02-architecture/decisions/`; `HANDOFF.md` or a notes folder -> `product/05-progress/` or
`docs/07-operations/`; an `api` folder under docs -> `docs/04-api/`. If a mapping is unclear, mark it
"unsure, ask" instead of guessing.

## Steps
1. `git status` (note uncommitted work), list tracked folders and every `.md` (`git ls-files`).
2. Read the first lines of each doc to classify it; do not read code files.
3. Find links: grep markdown links and path mentions that point to files that do not exist (stale links).
4. Find duplicates: same title or near-identical content in two places.
5. Output one table:

| Item | Status | Where it is now | Proposed `git mv` / action |
|---|---|---|---|
| ADRs | misplaced | `DECISIONS.md` | `git mv DECISIONS.md docs/02-architecture/decisions/README.md` |

Status is exactly one of: **present**, **missing**, **misplaced**, **duplicated**, **stale-link**.
6. Under the table: number of moves, which links each move would break (so structure-fix can repair them),
   and any file you would keep as is on purpose.
7. End with: "Nothing was changed. To apply this in small batches, use the structure-fix skill."
