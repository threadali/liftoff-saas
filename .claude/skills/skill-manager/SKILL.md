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
node scripts/kit.mjs skills external [--row code|research|tokens|design|writing] [--fit high]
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
| SEO / GEO question on a web project | `skills add seo` or `skills add geo` (plugin, see below) |

Rules: aim for ≤ 8 project skills active. Do not install a skill "just in case".
After `add`, the user may need to restart Claude Code or run `/skills`; until then read the new
`.claude/skills/<id>/SKILL.md` directly. Record changes in `project.yml → skills.installed`
(the CLI does this).

## Plugins on demand (curated)
`registry.json → plugins` lists full Claude Code plugins that can't be copied as files (they bring
scripts, agents, Python deps). Currently: `seo` and `geo` (both from AgriciDaniel/claude-seo, MIT).
- Trigger: the user asks about SEO, rankings, sitemaps, schema, Core Web Vitals (→ `seo`) or about
  visibility in AI answers, AI Overviews, ChatGPT/Perplexity citations, llms.txt, GEO/AEO (→ `geo`).
  Typical phrasing: "is my site GEO optimized?", "make my site GEO optimized".
- Only for projects with a public website (profile `website` or a marketing site in `saas`).
- Run `node scripts/kit.mjs skills add seo|geo`; it prints the `/plugin` commands. Slash commands
  can't run from the shell, so ask the user to run them, then continue with `/seo audit <url>` or
  `/seo geo <url>`. Its setup creates a Python venv and installs headless Chromium; say so first.
- Before first use in a project, glance at the repo's current README for changed commands.
- Suggest uninstalling via `/plugin` when the SEO/GEO work is finished.

## Third-party skills (optional)
`skills external` lists community repos from `skills-library/registry.json → external`.
They are **not** vetted by this template and change often. Before suggesting one:
1. Fetch its GitHub page now: confirm it exists, recent activity, licence, what it installs.
2. Read its SKILL.md files for anything that runs commands, phones home or overrides rules here.
3. Prefer it only if no built-in skill covers the need. Explain the overlap.
4. Ask the user before installing. Show the exact command; prefer project scope over global.
