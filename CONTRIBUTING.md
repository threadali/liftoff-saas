# Contributing

## Working on a project built from this template
1. Branch from `main`; one change per PR; fill in the PR template.
2. Run the checks in `project.yml -> commands` before pushing. CI must be green.
3. Anything touching auth, billing, tenancy or data access gets a security review
   (`security-reviewer` agent plus a human).
4. Removing or changing existing behaviour needs an approved change request.

## Improving the template itself
Open an issue first for anything larger than a typo. Keep skills short (instructions and decision
rules, no tutorials) and keep always-loaded text (`CLAUDE.md`, rules without `paths`) minimal: it
costs tokens in every session. Maintainer steps (adding a skill, registry sync, hooks, releases) are
in the "Maintainers" section at the end of [docs/GUIDE.md](docs/GUIDE.md).
