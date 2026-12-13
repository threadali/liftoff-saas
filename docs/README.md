# Docs

- [GUIDE.md](GUIDE.md): developer guide (skills system, `kit` CLI, blueprint, CI/CD, hooks, maintainers).
- [02-architecture/decisions/](02-architecture/decisions/README.md): ADRs and the stack decision land here.

Always-available skills (7): `plain-to-spec`, `kickoff`, `skill-manager`, `feature-builder`, `code-review`,
`structure-audit`, `structure-fix`. The remaining 29 download on demand (`node scripts/kit.mjs skills list`).

Numbered folders (`01-requirements` to `07-operations`) are created by
`node scripts/kit.mjs scaffold docs` when the project needs them.
