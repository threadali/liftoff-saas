# Test strategy decision guide

Tool names below are examples of categories. Verify live before adopting anything: maintenance
state, licence, versions (as of 2026-12-13, check each project's repository and release page).

## 1. Which shape?
| Shape | Idea | Fits | Risk |
|---|---|---|---|
| Pyramid | Many unit, some integration, few E2E | Logic-heavy code, many pure functions | Mocks hide wiring and query bugs |
| Trophy | Few unit, many integration, few E2E, static checks | CRUD-like SaaS on a framework | Slower suite if the database setup is heavy |
| Honeycomb | Mostly integration between services, little unit or E2E | Many services with clear contracts | Needs good contract tests |
| Diamond (E2E heavy) | Many UI tests | Almost never | Slow, flaky, expensive |

Recommended default for a typical SaaS: trophy. Real database in tests, because the worst
SaaS bugs (tenant leaks, bad migrations, wrong joins) live in queries and permissions.

## 2. Real, fake, mock, stub
| Double | Meaning | Use for | Avoid for |
|---|---|---|---|
| Real | The real thing (database in a container or temp instance) | Your own data layer, queues | Paid or external services |
| Fake | Working simplified version (in-memory email outbox, fake payment provider) | Email, payments, storage, AI | Anything where the real behaviour matters and drifts |
| Stub | Canned answers | Error branches, timeouts | Verifying behaviour |
| Mock | Asserts calls were made | Rarely; a call that must happen (audit write) | Most things; it ties tests to implementation |

## 3. How to run the database in tests
| Option | Speed | Fidelity | Notes |
|---|---|---|---|
| Same engine as production, per-run instance | Medium | High | Best; use transactions rolled back per test or truncate |
| Embedded or in-memory substitute engine | Fast | Low | Misses engine-specific behaviour, row-level policies; avoid for tenancy tests |
| Shared long-lived test database | Fast | Medium | Tests leak into each other; use unique tenant ids per test |

No Docker requirement is imposed: a locally installed engine or a managed throwaway database works the same way.

## 4. E2E vs API tests
- API-level tests (HTTP against the running app) cover permissions, validation, billing logic quickly and are far less flaky.
- Browser E2E for what only a browser shows: a signup flow wired through real pages, payment redirect, file upload, a drag action.
- Rule: if it can be asserted at the API, do it there; keep one browser test per critical journey.

## 5. Visual and accessibility checks
Screenshot comparisons catch layout regressions but create noise; limit to key screens at two widths.
Automated accessibility scans catch only part of the issues; pair with a manual keyboard pass for new screens.

## 6. Contract tests for third parties
- Record the shape you depend on (fields, status codes) and run it against the provider sandbox nightly.
- Webhooks: store signed sample payloads and replay them through your handler, including out-of-order and duplicate delivery.
- If a provider has no sandbox, wrap it and test the wrapper with recorded responses; mark data age.

## 7. Performance tests
Separate from correctness; see `performance-scaling`. Keep a tiny smoke benchmark in CI only if it is stable on your runners.

## 8. Coverage numbers
Line coverage rewards easy code. Prefer: list of critical paths each with a test, mutation testing on
the money and permission modules if you have time, and branch coverage as a hint, not a gate.

## 9. Who writes which test
| Test | Written by | When |
|---|---|---|
| Unit and integration | The feature author | With the feature |
| Cross-tenant and permission matrix | Author, reviewed by `code-review` | With every tenant-owned endpoint |
| E2E critical journey | Author or QA | When the journey is first built |
| Exploratory checks | A person using the product | Before each release |

## 10. CI gating options
| Gate | On every PR | Nightly | Before release |
|---|---|---|---|
| Lint, types | yes | yes | yes |
| Unit | yes | yes | yes |
| Integration (real database) | yes | yes | yes |
| Cross-tenant and permission suites | yes (cheap, never skip) | yes | yes |
| E2E critical journeys | only when relevant paths change | full | full on staging |
| Dependency audit and secret scan | quick scan | full history | yes |
| Load and performance | no | scheduled | against budget |
Speed levers: cache dependencies, run suites in parallel shards, run only affected tests on a PR
(while the nightly runs everything), keep E2E to a handful.

## 11. Tool categories by stack (examples, verify live)
- JavaScript or TypeScript: the project's native runner for unit and integration, a browser automation tool for E2E, an HTTP assertion helper for API tests.
- Python: pytest with a database fixture plugin, an HTTP client test helper, a browser automation tool for E2E.
- PHP, Ruby, Go, Java or .NET: the framework's own test harness first; add a browser tool only for E2E.
Choose what the framework community defaults to; an unusual tool costs onboarding time.

## 12. Decision record
Write the chosen shape, tools, commands and the "not tested" list in `tests/qa-plan.md`, and date it. Revisit when escapes (bugs found in production) show the shape is wrong: count them by layer that should have caught them.

## 13. Escape analysis
For each production bug ask: which layer should have caught it, and why did it not? Add that test first, then fix. Review the list monthly; if most escapes are integration-level, shift effort there.
