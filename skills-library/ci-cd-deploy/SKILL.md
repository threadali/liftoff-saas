---
name: ci-cd-deploy
description: Set up CI and deployment for the chosen host - fast checks, environments, secrets, migrations, release and rollback, health checks, smoke tests, preview environments and backups. Covers self-managed servers over SSH, managed platforms, containers and serverless. Use when creating or changing pipelines, deploys or rollback plans.
---
# CI/CD & deploy

Rules to obey: `.claude/rules/deployment.md`. Production deploys always need explicit approval.

## Procedure
1. Read `project.yml` (`stack.layers.hosting`, `deploy`, commands). If hosting is `unknown`, run
   `stack-selector` for hosting first.
2. **Ask (plain words, default first):**
   - Where will it run? (default: the simplest managed platform that fits the stack; a plain server
     over SSH if you already own one)
   - How many people can approve a production release? (default: one named reviewer, or two once
     there are paying customers)
   - Do you want a temporary preview site for every pull request? (default: yes if the host offers it)
   - How much downtime is acceptable during a release? (default: none; use atomic switch or rolling)
3. **CI first.** Tighten `.github/workflows/ci.yml` to the exact commands in `project.yml`: cache
   dependencies; lint, typecheck, unit + integration tests, build; target under 10 minutes.
   Read `references/pipeline-patterns.md` for stage order, caching and gating.
   Add `scaffold pipeline-quality` for nightly regression, dependency audit, history secret scan,
   PR dependency review. Run `node scripts/kit.mjs hooks install`.
4. **Environments:** dev, staging, production. Separate secrets and credentials per environment,
   stored in the CI/host secret store. Production sits behind a protected environment with
   required reviewers. See `references/environments-and-secrets.md`.
5. **Deploy strategy** (decision table in `references/release-strategies.md`):
   - Self-managed server: `node scripts/kit.mjs scaffold pipeline-ssh --dry-run`, then scaffold.
     Flow: build in CI, copy to `releases/<id>`, link shared `.env`, optional approved migrations,
     atomic symlink switch, on-server health check with auto-rollback, keep N releases.
     Fill `project.yml -> deploy`; write `infrastructure/deploy-profile.md`.
   - Managed platform, containers, serverless: look up the platform's current official deploy
     action or CLI (verify live, as of 2026-12-13, from its docs); keep the same structure
     (reusable deploy job, protected production, smoke tests); use previews and instant rollback.
   The scaffolded files are starting points: rename, merge or drop what does not fit.
6. **Migrations:** a separate, approved step, compatible with the previous release
   (expand, then contract). Never inside the app start-up path of production.
7. **After deploy:** health endpoint, smoke tests of critical journeys, error-rate watch; rollback
   automatically or alert loudly. Record the release in `releases/` if scaffolded.
8. **Backups:** `scripts/backup.sh` with the store's dump command; schedule it, and log one tested
   restore in `disaster-recovery/` (see `compliance-privacy` for RPO/RTO).
9. Pin action versions (commit SHA for third-party actions), least-privilege tokens, no secrets in logs.

## Done when
- A PR runs CI green end to end and shows the real commands' output.
- Staging deploys from green main; production needs a human approval (tested once, not assumed).
- A rollback was rehearsed on staging and took under the agreed time (write the number down).
- A deliberately failing health check triggers rollback or an alert.
- No secret appears in logs, artifacts or the repo (`node scripts/kit.mjs secrets --history`).

## Load more
- `references/pipeline-patterns.md` - stage order, caching, matrix, gating, example workflows for 3 stacks.
- `references/environments-and-secrets.md` - env separation, OIDC vs stored keys, secret rotation, previews.
- `references/release-strategies.md` - atomic symlink, blue/green, rolling, canary, serverless; migrations and rollback.
- `references/pitfalls-and-checklist.md` - common failures and a pre-production and test checklist.
- Shipped files (keep working, adapt per host): `workflows/deploy-staging.yml`,
  `workflows/deploy-production.yml`, `workflows/smoke-tests.yml`, `workflows/nightly.yml`,
  `workflows/security.yml`, `scripts/deploy.sh`, `scripts/release-symlink.sh`,
  `scripts/health-check.sh`, `scripts/backup.sh`. Read one only when you are changing that step.
