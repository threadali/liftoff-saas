# Contributing

## Working on a project built from this template
1. Branch from `main`; one change per PR; fill in the PR template.
2. Run the checks in `project.yml → commands` before pushing. CI must be green.
3. Anything touching auth, billing, tenancy or data access gets a security review
   (`security-reviewer` agent plus a human).
4. Removing or changing existing behaviour needs an approved change request.

## Improving the template itself
- **Add a skill**: create `skills-library/<id>/SKILL.md` (frontmatter `name` = folder name, one-line
  `description` that says *what* and *when*), add an entry to `skills-library/registry.json` with
  `phase`, `tags` and `triggers`, then run `node scripts/kit.mjs registry sync` and
  `node scripts/kit.mjs doctor`.
- **Keep skills short**: instructions and decision rules, no tutorials. No hard-coded product names
  where the choice should be researched at runtime — point to `stack-selector` instead.
- **Always-loaded text** (`CLAUDE.md`, rules without `paths`) costs tokens in every session. Add to it
  only what applies to every task.
