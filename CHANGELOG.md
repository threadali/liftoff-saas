# Changelog

All notable changes to this project are documented here
(format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), versions: [SemVer](https://semver.org/)).

## [Unreleased]
### Changed
- Renamed to **Claude Code SaaS Starter**; README refocused on SaaS and optimized for GitHub search.
- README rewritten for Claude Code users (founders, agencies, developers) with a worked example; technical reference in `docs/GUIDE.md`.
- Tenancy now starts by asking if multi-tenancy is needed (internal tool / client portal / SaaS); new `automation` profile and integration triggers.
- Claude adapts to the user's experience, asks simple multiple-choice questions and runs every command itself.
- Skills source auto-detected from the template the project was created from; pruning only after a successful test download.

### Added
- Full folder blueprint (20 modules incl. data, scripts, artifacts, memory subfolders) as an optional menu with `--dry-run`.
- CI/CD templates: reusable SSH deploy, staging/production, smoke, nightly, security workflows; deploy/rollback/health/backup scripts reading `project.yml`.
- `kit status` (phase gaps), SessionStart status line, `kit hooks install` (git pre-commit/pre-push), `kit get`, `review_mode` (full/lean/solo).
- Idea validation verdict, user flows, scope check, pricing/QA plan/threat model/launch checklist templates; agent model tiers.
- On-demand `seo` and `geo` plugin entries (AgriciDaniel/claude-seo), triggered by SEO / AI-search questions.

## [1.0.0] - 2026-12-13
### Added
- Lean `CLAUDE.md` with core working principles, path-scoped rules, deterministic hooks.
- 30 on-demand SaaS skills in `skills-library/` with a registry and the `kit` CLI.
- `kickoff` and `skill-manager` core skills; `architect`, `security-reviewer`, `verifier` agents.
- Blueprint-based scaffolding, doc templates and stack-agnostic CI.
