# Impact analysis and preservation

## 1. Impact template (copy into the pull request or plan)
| Area | Questions | Evidence |
|---|---|---|
| Code | Which files, modules, functions change? Who calls them (search results)? | grep output |
| Data | Tables, columns, enums, indexes, constraints, stored files, caches, search indexes | migration list |
| API | Endpoints, request and response fields, status codes, error shapes, rate limits | contract test |
| Events | Webhooks out, events in, queue messages, analytics events | schema diff |
| UI | Screens, flows, copy, permissions, emails, exports | screenshots |
| Roles and plans | Who sees a difference: owner, admin, member, staff; which plans | matrix |
| Tenants | Anyone with custom settings, imports, old data, integrations that depend on the old way | query results |
| Jobs and schedules | Cron, retries, long-running tasks mid-deploy | job list |
| Operations | Deploy order, flags, rollback, monitoring, runbooks | plan |
| Docs | Feature spec, API docs, data dictionary, release notes | list |

Finding callers: search by symbol and by string (route paths, event names, column names, feature
names in config); check dynamic uses (reflection, string-built queries, templates). Absence of a
search hit is weak evidence in dynamic code; add a test or a runtime log to prove it.

## 2. Preservation registry format
Lives in `feature-management/preservation-registry.md`. One row per protected behaviour.
| Id | Behaviour (plain words) | Why protected | Where enforced (test, file) | Owner | Change needs |
|---|---|---|---|---|---|
| PRES-001 | Exports contain the same columns in the same order | Customers' scripts parse them | `tests/regression/export_columns` | Product | CHG + 90-day notice |
| PRES-002 | A cancelled tenant keeps read access until period end | Contract promise | `tests/billing/cancel_access` | Billing owner | CHG + legal check |
Rules: ids never reused; a row is added when a customer promise, contract, or past incident creates
a dependency; a row is removed only through an approved change request.

## 3. Characterization tests (pin what exists)
Use when code has weak tests and you must change it.
1. Pick inputs that matter: typical, edge, empty, large, wrong, from each role and tenant.
2. Run the current code, record the outputs exactly (JSON, numbers, rendered text, permission result).
3. Store them as expected values in tests. Do not "fix" odd outputs yet; note them as questions.
4. Commit before any change. After the change they should still pass, or each difference is reviewed.
Example shape (language-neutral):
```
for case in cases: assert current_behaviour(case.input) == recorded[case.name]
```
For floating or time-dependent output, round and inject the clock so recordings are stable.

## 4. Before and after capture
| Kind | How | Compare with |
|---|---|---|
| API responses | Call key endpoints with fixed data in both versions, save JSON | a structural diff ignoring ids and timestamps |
| Calculations | Run the same dataset through old and new code (shadow mode) | totals and row-level differences |
| UI | Screenshots of key screens at a small and a large width, each role | visual review; list every difference |
| Performance | Baseline numbers from the same benchmark and data | within the stated budget |
| Database | Row counts, checksums on migrated tables, constraint checks | before and after report |
| Emails and exports | Save rendered samples | text diff |

Shadow mode: run the new path next to the old, return the old result, log differences, and only
switch when differences are explained. Good for pricing, permissions and search rewrites.

## 5. Choosing the regression subset
- Always: tests tagged with the affected feature, cross-tenant and permission suites, critical journeys that pass through the touched code.
- Add: contract tests of any changed boundary, migrations tests if the schema moved.
- Full suite before merge for shared code (auth, billing, tenancy, database access, UI shell).

## 6. Refactor versus behaviour change
Keep them in separate commits and pull requests when possible. A refactor must leave every test
and snapshot untouched. If a test had to change, it is a behaviour change: say so, and record why.

## 7. Evidence format
Paste: commands, summary lines, links to the diff or screenshot folder, list of expected differences,
list of unexpected differences with decision.

## 8. Worked example (illustrative)
Change: replace the hand-written invoice total with the billing provider's computed total.
- Protected: invoice PDF layout, totals to the minor unit, tax lines, rounding, currency.
- Callers found: invoice page, monthly email, CSV export, revenue snapshot job, API `GET /invoices`.
- Characterization: 30 stored invoices (all plans, with discounts and tax) recorded before the change.
- Shadow run: for one week, compute both, return old, log any difference above zero minor units.
- Result: three differences, all from half-cent rounding; decision recorded as an approved change (CHG) with a customer note.

## 9. Questions for the owner when the impact is large
1. Which customers would notice first, and how would they tell us?
2. Can this ship to staff tenants for a week before everyone?
3. What is the worst plausible failure, and how fast can we undo it?
4. Is there a quiet period for deployment (billing runs, month end, big customer events)?

## 10. Registry hygiene
Review the registry each release: rows with no enforcing test get one or are marked Unknown;
rows whose feature was removed are closed through the change request that removed it.
