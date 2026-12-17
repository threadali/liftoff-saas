---
name: feature-builder
description: Build a feature end to end with a plan, tests first, small commits, verification and doc updates - preserving existing behaviour. Use for any new feature or significant change to an existing one.
---
# Feature builder

1. **Understand + scope check** — read the spec/issue (or write one from
   `templates/docs/feature-spec.md`, id `FEAT-###`). Check it against the PRD's MVP cut:
   *in scope* → continue · *out of scope* → say so, offer to log it as a change request or backlog
   item · *conflicts with an existing feature* → change request first. List affected features,
   data, APIs, permissions, tenants, plans.
2. **Plan** — 3–8 steps, each independently verifiable. Note risks, migrations, flags.
   Approval depends on `project.yml → review_mode`: `full` = approve every plan; `lean` = approve
   when it touches auth, billing, data model, tenancy or removes behaviour; `solo` = proceed and
   report. Production deploys, destructive migrations and deletions always need approval.
3. **Skills** — `node scripts/kit.mjs skills suggest "<feature>"`; add only what matches.
4. **Test first** — acceptance criteria → failing tests (incl. cross-tenant + permission cases).
5. **Implement** — smallest change that passes; follow existing patterns; no drive-by refactors.
6. **Verify** — run lint, typecheck, tests, build from `project.yml`; show real output. Then start
   the app the owner's way (`docs/OWNER-TEST-GUIDE.md`), do one real action and read the result. For
   UI, screenshot it at a small and a large width (headless Playwright or the stack's browser tool) in
   normal, empty, error and no-permission states, and fix differences from the spec.
7. **Review** — run the `security-reviewer` agent if auth/billing/data access changed; `verifier`
   agent before calling it Completed (in `full` mode for every feature, in `solo` only for
   auth/billing/data access).
8. **Document** — update feature status, the `docs/GAP-REGISTER.md` row (usable only with evidence),
   `docs/OWNER-TEST-GUIDE.md`, API docs and data dictionary as relevant. If a requirement changed,
   run `node scripts/kit.mjs stale`. Commit, then update `docs/HANDOFF.md`.
