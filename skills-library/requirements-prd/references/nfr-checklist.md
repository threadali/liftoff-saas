# Non-functional requirements checklist

Read at step 5. For each row: write a number, or `Unknown - to measure by <date>, owner <role>`.
Targets below are example starting points, not standards; adjust to the product.

## Availability and resilience
| Item | Question | Example starting point | How verified |
|---|---|---|---|
| Uptime target | What outage is acceptable? | 99.5 percent monthly for v1 | uptime checks (`observability`) |
| Recovery point (RPO) | How much data can we lose? | 24 h for v1, 1 h later | restore test |
| Recovery time (RTO) | How long to be back? | 4 h | restore drill |
| Degradation | What still works if email/AI/payments are down? | read paths stay up | fault test |

## Performance
| Item | Example | Verified by |
|---|---|---|
| Page/API latency budget | p95 under 500 ms for list endpoints | load test (`performance-scaling`) |
| Largest tenant | 100k rows in the biggest table | seeded dataset |
| Background job latency | 95 percent of exports in under 5 min | queue metrics |
| Concurrency | 200 simultaneous users | load test |

## Tenancy and security
| Item | Requirement | Verified by |
|---|---|---|
| Isolation | Tenant resolved only from the verified session; every query scoped; data-layer policy in addition | cross-tenant negative tests |
| Authorization | Permission matrix enforced on the server per role | authz matrix test |
| Authentication | Session lifetime, MFA policy, reset flow limits | auth tests |
| Secrets and keys | Never in client or git; rotation process | secret scan |
| Abuse | Rate limits on auth, signup, expensive, AI endpoints | rate-limit test |
| Audit | Security-relevant actions logged without secrets | log review |
| Noisy neighbour | Per-tenant quotas | load test with one huge tenant |

## Privacy and compliance
Regions served; personal data categories; retention periods; export and deletion within a stated
number of days; subprocessors; consent rules. Mark "Not legal advice" and route to
`compliance-privacy`. Verify rules by region live, as of 2026-12-13, before promising dates.

## Usability and reach
| Item | Example |
|---|---|
| Accessibility | Keyboard operable; contrast and labels per a named level (choose and record the level) |
| Localization | Languages, date/number formats, currencies, right-to-left yes/no |
| Browsers/devices | Last two versions of major browsers; mobile width from 360 px |
| Email and notifications | Time zone rules, unsubscribe |

## Operability and cost
Deploy frequency, rollback time, support hours, log retention, monthly cost ceiling, per-tenant cost
for AI or storage (ties to `billing-subscriptions` limits).

## Side by side: how strict for v1?
| Level | Typical choice | When |
|---|---|---|
| Pilot | Single region, best-effort uptime, daily backup | under ~20 customers, no regulated data |
| Business | 99.5-99.9 uptime, tested restore, audit log | paying B2B customers |
| Enterprise | SSO, SLA, residency, formal audits | contracts demand it |
Pick one tier and record the reason as an ADR; revisit when a contract demands more.

## Writing an NFR (pattern)
"The <system> shall <measurable behaviour> under <condition>, measured by <method>."
Example: "The projects list shall render within 1.5 s at p95 with 500 projects, measured in the nightly load test."

## Pitfalls
- Copying an availability target nobody can afford.
- NFRs with no test: they decay silently.
- Treating tenancy as a feature instead of a baseline.
- Forgetting the biggest-customer case when sizing.
- Promising compliance dates before researching current rules.

## Checklist
- [ ] Every row above is numbered or marked Unknown with owner.
- [ ] Isolation line present and linked to cross-tenant tests.
- [ ] A tier (pilot / business / enterprise) chosen and justified.
- [ ] Each NFR names how it will be verified.

## Recording format
Keep NFRs in one table in the PRD: id (NFR-###), statement, target, verification, owner, status.
Link each to a test or monitor id so the number is checked, not just written.
Revisit the table at each release and whenever a customer contract adds a demand.
