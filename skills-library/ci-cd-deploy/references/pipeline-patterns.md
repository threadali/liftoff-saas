# Pipeline patterns

Goal: fast feedback on every change, one trusted path to production. Everything below is
illustrative; use the exact commands recorded in `project.yml`.

## Stage order (cheapest and most likely to fail first)
| Stage | Why here | Typical time |
|---|---|---|
| 1. Install with cache | everything depends on it | 10-60 s |
| 2. Lint + format check | fails in seconds | under 30 s |
| 3. Typecheck / compile | catches wiring errors | under 60 s |
| 4. Unit tests | no network, no DB | under 2 min |
| 5. Integration tests (real DB) | needs a service container | 2-5 min |
| 6. Build artifact | the thing you will deploy | 1-3 min |
| 7. E2E on critical journeys | slowest, run on the built artifact | 3-8 min |
| 8. Deploy (only from main or tag) | gated on all above | varies |

Run 2-4 in parallel jobs when they are independent. Build the artifact **once**; deploy that exact
artifact to staging and then production (never rebuild per environment).

## Decision guide: how many pipelines?
| Option | Good for | Cost |
|---|---|---|
| One workflow, jobs with `needs` | small team, simple | slow PRs if everything runs on every push |
| CI workflow + separate deploy workflows (shipped layout) | most SaaS | a little more YAML, clear permissions per file |
| Monorepo with path filters | several apps in one repo | filters must be reviewed or changes slip through untested |
| Merge queue | busy main branch | extra setup; avoids "green alone, red together" |

Recommendation: separate CI and deploy files, as `workflows/` here does. Give CI read-only
permissions; only the deploy workflows get write or cloud credentials.

## Caching
- Cache the package manager's download cache keyed by the lockfile hash, not `node_modules` itself.
- Never cache secrets, `.env` files or build output that embeds secrets.
- A cache hit must not change test results. If it can, the key is wrong.

## Example A: Node (illustrative)
```yaml
jobs:
  test:
    runs-on: ubuntu-latest
    services:
      db: { image: postgres:16, env: { POSTGRES_PASSWORD: ci }, ports: ['5432:5432'] }
    steps:
      - uses: actions/checkout@<pinned-sha>
      - uses: actions/setup-node@<pinned-sha>
        with: { node-version-file: .nvmrc, cache: npm }
      - run: npm ci
      - run: npm run lint && npm run typecheck
      - run: npm test
```
## Example B: Python (illustrative)
```yaml
      - uses: actions/setup-python@<pinned-sha>
        with: { python-version-file: .python-version, cache: pip }
      - run: pip install -r requirements.lock
      - run: ruff check . && mypy .
      - run: pytest -q --maxfail=3
```
## Example C: Go or other compiled stack (illustrative)
```yaml
      - uses: actions/setup-go@<pinned-sha>
        with: { go-version-file: go.mod }
      - run: go vet ./... && go test ./... -race
      - run: go build -trimpath -o dist/app ./cmd/app
```
Pin third-party actions to a full commit SHA and let a dependency bot propose updates.
Version numbers for runners and images: verify live, as of 2026-12-13, from the provider docs.

## Gating rules
- Required checks on main: lint, types, unit, integration, build. E2E required for critical paths.
- Nobody pushes straight to main; branch protection is on. Admins are not exempt.
- Fork PRs get no secrets. Use the "pull request" trigger for untrusted code; never run untrusted
  PR code under a trigger that exposes secrets.
- Concurrency: one deploy per environment at a time; cancel superseded CI runs, never superseded deploys.

## Speed levers, in order
1. Cache. 2. Split slow tests across shards. 3. Run only affected packages in a monorepo.
4. Bigger runner. 5. Delete tests that test nothing (report first, do not silently remove).

## Beyond the basics (coverage ideas)
- Preview environment per PR with a seeded two-tenant database and an auto-comment with the URL;
  destroy on close.
- Software bill of materials and a dependency review on PRs; image or package scan before deploy.
- Build provenance/attestation so production only accepts artifacts built by your pipeline
  (verify the current feature set of your CI provider live).
- Pipeline duration and flake rate as tracked numbers; review monthly.
- Scheduled nightly full regression and dependency audit (`workflows/nightly.yml`, `workflows/security.yml`).
