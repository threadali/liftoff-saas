---
name: test-strategy
description: Set up and apply the testing strategy - test pyramid, tooling, fixtures, tenant-isolation and permission tests, contract and E2E tests for critical journeys, flaky-test policy, CI gating and test-data hygiene. Use when setting up tests, writing tests for a feature, or when coverage of critical paths is unknown.
---
# Test strategy

Goal: the few tests that would catch the failures that hurt most, fast enough that people run them.

## Ask first (plain words, recommended default)
1. "Which five things must never break?" Default: signup and login, invite a teammate, upgrade or pay,
   the main value action, and "one customer cannot see another's data".
2. "How long may a pull request wait for tests?" Default: under 10 minutes; slower suites run nightly.
3. "Is there a real staging environment with test-mode payments and email?" Default: assume no; use fakes.
4. "Who fixes a failing test?" Default: the author of the change that broke it, same day.
5. "Is a coverage number required by a customer?" Default: no number as a gate; track critical-path coverage by list.

## Procedure
1. **Inventory the risks.** List critical journeys, money paths, permission rules, tenant boundaries,
   integrations. Rank by cost of failure x likelihood. Write it into `tests/qa-plan.md`
   (from `templates/docs/qa-plan.md`).
2. **Pick the shape** (see decision guide): pyramid, trophy or honeycomb, based on where bugs occur.
   Default for a new SaaS: many integration tests against a real database, few E2E, unit tests for pure logic.
3. **Choose tools** with `stack-selector`; verify live (as of 2026-12-13) that the runner is maintained.
   Record the commands in `project.yml`.
4. **Fixtures and data.** Factories, not shared dumps. Two tenants (A and B) with users in each role
   in every integration suite. Fake data only (see test-data patterns).
5. **Fakes at the edge.** Email, payments, AI, SMS, time and randomness behind interfaces; contract
   tests keep fakes honest against the provider's sandbox.
6. **Write tests with the feature** (`feature-builder` step 4): acceptance criteria become failing tests first.
7. **Cross-tenant and permission suites.** For each tenant-owned endpoint: read, list, update, delete,
   export, search and count as tenant B against A's ids, expect denied or empty, and no data in errors.
8. **E2E** only for the critical journeys, run against a built app with seeded data; stable selectors.
9. **CI gates**: lint, types, unit, integration on every PR; E2E on PRs touching critical paths; full
   regression, dependency audit and security suite nightly (see `ci-cd-deploy`).
10. **Flaky policy**: quarantine with an issue and an owner within a day, fix or delete within a sprint.
11. **Trace**: TEST ids map to REQ and FEAT in the traceability table.

## Done when
- The five critical journeys each have a passing automated test; output pasted exactly as printed.
- A failing cross-tenant test exists in the repo history (you saw it fail when scoping was removed) and passes now.
- CI runs the gated suites and the time is recorded.
- No skipped or disabled test without an issue link.
- `qa-plan.md` lists what is not tested and why.

## Load more
- `references/decision-guide.md` - test shapes, tools by stack type, mocks vs fakes vs real, E2E vs API tests.
- `references/implementation-patterns.md` - example code: tenant factories, isolation tests, fakes, contract tests, 3 stacks.
- `references/pitfalls-and-checklist.md` - failure list, flaky-test triage, release test checklist. Read before sign-off.
