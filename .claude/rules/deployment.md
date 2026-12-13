---
description: CI/CD, infrastructure and environments
paths:
  - ".github/workflows/**"
  - "infrastructure/**"
  - "infra/**"
  - "deploy/**"
  - "**/Dockerfile*"
  - "**/*.tf"
  - "**/docker-compose*"
---
# Deployment
- Deploy only reviewed, CI-green commits. Staging before production.
- Separate credentials per environment; secrets live in the CI/host secret store only.
- Every deploy is reversible: keep the previous release and a tested rollback path.
- Health check + smoke test after deploy; roll back automatically or loudly on failure.
- Migrations run as an explicit, approved step and must be compatible with the previous release.
- Pin actions/images/runtimes to versions; least-privilege tokens for CI.
