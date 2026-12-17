---
name: skill-manager
description: Install, swap or remove project skills on demand so only relevant ones are loaded. Use when starting a new phase or feature, when a task needs expertise no active skill covers, or when the user asks which skills to use.
---
# Skill manager

Every installed skill costs context in every session. Keep the active set small and relevant.

## Commands
```
node scripts/kit.mjs skills list [--phase P] [--installed]
node scripts/kit.mjs skills suggest "<task in plain words>" [--phase P]
node scripts/kit.mjs skills add <id...> | --phase P     # downloads the latest version
node scripts/kit.mjs skills update [id...]              # refresh installed skills
node scripts/kit.mjs skills remove <id...> | --phase P [--keep id,...]
```
The project keeps only an **index** (`skills-library/registry.json`: id, phase, one-line
description, triggers). `add` downloads that skill's files fresh from the pinned upstream template
repo, so you always get the current version and nothing stale sits in the project. Always on (7):
`plain-to-spec` (everyday words to a precise spec), `kickoff`, `skill-manager`, `feature-builder`, `code-review` (writing code), `structure-audit`,
`structure-fix` (tidying folders and docs).

Choose from the index only. Don't load or describe a skill you haven't installed; if two look
similar, pick the one whose triggers match the task and say why. Prefer one good skill over two
overlapping ones.

## When to swap
| Moment | Do |
|---|---|
| Project start | `add --phase discover` (kickoff does this) |
| Decisions approved | remove discover skills you won't revisit; suggest `--phase foundation` |
| New feature | `suggest "<feature>"`; add the 1–3 that match; remove unrelated build skills |
| Before release | add quality + ship skills (`test-strategy`, `security-audit`, `ci-cd-deploy`, `release-docs`) |
| After launch | keep `observability`, `regression-guard`, plus what the current work needs |
| SEO / GEO question on a web project | `skills add seo` or `skills add geo` (Rank Arrow skill set, coming soon, see below) |

Rules: aim for ≤ 8 project skills active. Do not install a skill "just in case".
After `add`, the user may need to restart Claude Code or run `/skills`; until then read the new
`.claude/skills/<id>/SKILL.md` directly. Record changes in `project.yml → skills.installed`
(the CLI does this).

## Rank Arrow skill sets (coming soon)
`registry.json -> plugins` lists the Rank Arrow skill sets that will cover SEO and AI search:
`seo` is Page One SEO (github.com/threadali/page-one-seo-claude-skills) and `geo` is Answerable AEO
(github.com/threadali/answerable-aeo-claude-skills). They are not published yet, so `skills add`
only tells the user they are coming soon.
- Trigger: the user asks about SEO, rankings, sitemaps, schema, Core Web Vitals (`seo`) or about
  visibility in AI answers, AI Overviews, llms.txt, GEO or AEO (`geo`).
- Only for projects with a public website (profile `website` or a marketing site in `saas`).
- Say plainly that the skill set is coming soon, then do what the built-in skills can cover
  (for example `content-writing`, `product-analytics`) and note the rest in `docs/VERIFY-QUEUE.md`
  if the project keeps one.
