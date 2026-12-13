---
name: test-strategy
description: Set up and apply the testing strategy - test pyramid, tooling, fixtures, tenant-isolation and permission tests, E2E for critical journeys, CI gating. Use when setting up tests, writing tests for a feature, or when coverage of critical paths is unknown.
---
# Test strategy

0. Write/refresh `tests/qa-plan.md` (from `templates/docs/qa-plan.md`).
1. Critical journeys first (signup → activation, invite, upgrade/downgrade, cancel, password reset,
   core value action). Each gets one E2E test.
2. Layers: unit (pure logic) · integration (real DB in a container or test instance, real queries) ·
   API/contract · E2E (few, stable) · security (cross-tenant, authz matrix) · performance (budgets).
3. Tooling: pick the stack's standard runner via `stack-selector`; record commands in `project.yml`.
4. Fixtures: factories per entity with a tenant; two tenants by default so isolation is always tested.
5. Fakes for email, payments, AI, external APIs; contract tests against provider sandboxes nightly.
6. CI gates on lint, types, unit, integration; E2E on PR for critical paths; full regression nightly.
7. Flaky test = bug: quarantine with an issue, fix within the sprint; never silently retry forever.
8. Map TEST ids to REQ/FEAT in the traceability table.
