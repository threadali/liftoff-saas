# Environments and secrets

## Layout
| Env | Purpose | Data | Who deploys | Approval |
|---|---|---|---|---|
| local | developer machine | fake seeds only | developer | none |
| preview | one per PR, short-lived | fake seeds, two tenants | automatic | none |
| staging | production twin | fake or anonymised | automatic from green main | none |
| production | real customers | real | tag or manual | required reviewer |

Rules: staging mirrors production in config shape (same services, same flags mechanism, smaller
size). Production data never flows down to staging or local; use generated fake data
(`.claude/rules/database.md`).

## Decision guide: how CI proves who it is to the cloud
| Option | Pros | Cons |
|---|---|---|
| Long-lived key stored as secret | works everywhere, simple | leak = long exposure; must rotate by hand |
| Short-lived token via OIDC trust between CI and cloud | no stored key, auto-expires, can be limited to one repo/branch/environment | needs one-time setup in the cloud account; not every host supports it |
| SSH deploy key (self-managed server) | the usual choice for a plain server | restrict it to a deploy-only user; one key per environment |

Recommendation: OIDC where the host supports it (verify live, as of 2026-12-13, in the host docs);
otherwise a per-environment key with the least privilege and a rotation date written in
`docs/07-operations/`.

## Secret handling
1. Store in the CI environment's secret store, scoped to that environment (production secrets are
   only readable by jobs that target the production environment).
2. App reads secrets from environment variables or the host's secret manager at start-up.
3. `.env.example` lists names and safe dummy values only. Real `.env*` is never committed.
4. Rotation: record owner, last rotated, next due. Rotate immediately on staff leaving or suspected leak.
5. Logs: mask secrets; never `echo` an env var; do not use `set -x` in scripts that touch secrets.
6. Build-time vs run-time: anything baked into a client bundle is public. Only public keys go there.

## Example: workflow using an environment (illustrative)
```yaml
deploy:
  environment: production        # reviewers required in repo settings
  permissions: { contents: read, id-token: write }   # id-token only if using OIDC
  steps:
    - run: ./scripts/deploy.sh    # reads SSH_HOST etc. from environment secrets
```
## Example: server with a shared env file (illustrative)
```
/srv/app/
  releases/20261213-abc1234/   # immutable build
  shared/.env                  # mode 600, owned by the app user
  current -> releases/...      # symlink switched atomically
```
## Example: serverless or container host (illustrative)
Secrets live in the platform's per-environment secret store; the pipeline only triggers the
deploy and never sees the values. Check the platform docs for the current command.

## Preview environments and tenants
- Seed two tenants so the cross-tenant tests can run against previews.
- Do not point previews at production services (payments live mode, real email). Use provider test
  modes and a mail sink.
- Expire previews automatically (on PR close and after N days).

## Branch and tag protections
- Main requires PR, review and green checks. Tags `v*.*.*` create production releases; restrict who
  can create them.
- Production environment: required reviewers, optional wait timer, restricted to main/tags.
- The person who wrote a risky change should not be the only approver (when the team allows).

## Test checklist
- [ ] Staging job cannot read production secrets (try it with a throwaway secret).
- [ ] A PR from a fork gets no secrets.
- [ ] Deploy to production waits for approval; rejection stops the run.
- [ ] Secret scan of full git history is clean (`node scripts/kit.mjs secrets --history`).
- [ ] Preview databases contain two fake tenants and no real data.
- [ ] Rotation: replace one staging secret, redeploy, app still healthy.
