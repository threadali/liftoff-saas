---
name: ci-cd-deploy
description: Set up CI and deployment for the chosen host - fast checks, environments, secrets, migrations, release + rollback, health checks and smoke tests. Supports self-managed servers over SSH (native, Docker optional), managed platforms and serverless. Use when setting up or changing pipelines or deploys.
---
# CI/CD & deploy

1. Read `project.yml → stack.layers.hosting`. If unknown, run `stack-selector` for hosting first.
2. CI (tighten `.github/workflows/ci.yml` to the exact commands in `project.yml`): cache deps;
   lint, typecheck, unit + integration tests, build; target < 10 min. Add `scaffold pipeline-quality`
   for nightly full regression, dependency audit, history secret scan and PR dependency review.
   Run `node scripts/kit.mjs hooks install` so secrets are blocked at commit time too.
3. Environments: dev → staging → production. Separate secrets per env in the CI/host secret store.
   Production deploy needs a protected environment with required reviewers.
4. Deploy strategy by host type:
   - **Self-managed server (SSH)**: `node scripts/kit.mjs scaffold pipeline-ssh --dry-run`, then
     scaffold. You get reusable `_deploy-ssh.yml`, staging (on green main), production (tag/manual,
     protected environment), smoke tests, and `infrastructure/deploy/` scripts: build in CI → rsync
     to `releases/<id>` → shared `.env` linked → optional approved migrations → atomic symlink switch
     → on-server health check (auto-rollback) → keep N releases. Fill `project.yml → deploy`, write
     `infrastructure/deploy-profile.md` for the chosen runtime, adapt anything that doesn't fit.
   - **Managed platform / containers / serverless**: research the platform's current official
     deploy action/CLI; keep the same structure (reusable deploy job, protected production,
     smoke tests) but replace the SSH step. Use preview environments and instant rollback.
   The scaffolded files are starting points, not a standard: rename, merge or drop what doesn't fit.
5. Migrations: separate, approved step; compatible with the previous release (expand/contract).
6. After deploy: health endpoint, smoke tests of critical journeys, error-rate watch; auto-rollback
   or alert on failure. Record releases in `releases/` if scaffolded. Backups: `infrastructure/deploy/backup.sh` with the
   store-specific dump command; schedule it and log a tested restore in `disaster-recovery/`.
7. Pin action versions; least-privilege deploy keys; never echo secrets in logs.
