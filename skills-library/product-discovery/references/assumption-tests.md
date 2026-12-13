# Assumption tests

Read at step 5. Turn every "we believe" into a test with a number and a deadline.

## Assumption map
List assumptions in four groups, then rank by (impact if wrong) x (how little we know):
- Desirability: customers want it, enough to switch.
- Viability: they pay enough, we can reach them for less than they pay (acquisition cost vs lifetime value).
- Feasibility: we can build and run it (data, integrations, AI quality, compliance).
- Safety: it will not break trust (tenant data, privacy, abuse).
Test the top three only.

## Test card (copy per assumption)
```
Assumption:   Small clinics will pay monthly to automate reminders.   (example)
Test:         Offer a 30-day paid pilot to 10 clinics by direct message.
Metric:       Accepted pilots out of 10.
Pass if:      >= 3 accept at the stated price.
Fail action:  Pivot to the segment that accepted, or kill.
Deadline:     2 weeks.    Owner: founder.    Cost: ~0.
Result:       (fill after; date)
```

## Cheap tests, side by side
| Risk | Test | Signal | Weakness |
|---|---|---|---|
| Nobody wants it | Interviews + workaround count | Quotes | Politeness |
| Price too high | Show price before demo; ask for a deposit | Acceptance rate | Small sample |
| Cannot reach buyers | Run one outreach channel for a week | Reply rate | Channel-specific |
| AI quality not enough | Hand-label 30 real cases, run the model, score | Accuracy and cost per case | See `ai-features` |
| Integration blocked | Read their API terms; build a throwaway call | Works or not | Rate limits later |
| Compliance blocker | Ask two prospects for their security questionnaire | List of demands | See `compliance-privacy` |
| Users will not adopt | Concierge: do it by hand for 3 customers | Repeat use | Does not prove scale |

## Pricing tests
- Van Westendorp style questions or direct "at what price would this be too expensive" give ranges, not answers.
- Better: ask for money. A small paid pilot beats any survey.
- Test the metric (seat vs usage) by describing both bills for the same customer and asking which they prefer.

## Scope control
- Each v1 feature must trace to a tested assumption; otherwise it moves to non-goals.
- Write non-goals as sentences ("v1 does not do X because Y") so they survive review.

## Example snippets (illustrative, any stack)
Tracking tests in the repo, plain markdown, `product/01-overview/assumptions.md`:
```
| ID | Assumption | Test | Pass line | Status | Evidence link |
| A-01 | ... | ... | ... | Planned | |
```
Status uses the repo's fixed words: Planned, In progress, Completed, Blocked, Deferred.

## Pitfalls
- Moving the pass line after seeing results.
- Testing the easy assumption (can we build it) instead of the scary one (will they pay).
- Asking leading questions; recruiting only friends.
- Too many tests at once; the founder cannot read the results.
- Forgetting to record the result: the brief then claims knowledge it does not have.

## Checklist
- [ ] Top three risks have test cards with numeric pass lines.
- [ ] Results are dated and linked; failures are written down, not softened.
- [ ] The verdict cites results, not feelings.
- [ ] Surviving assumptions feed `requirements-prd` as stated constraints.

## Worked example: AI quality assumption (illustrative)
Assumption: "The model can extract invoice totals accurately enough to skip human review."
Test: 30 real-looking invoices, hand-labelled; run the candidate model; count exact matches.
Pass line written first: at least 95 percent exact and under a set cost per document.
Result paths: pass -> build with a review screen anyway for low-confidence cases; fail -> keep human
in the loop and price the product as assisted, not automatic. See `ai-features` for evals.

## Reviewing results as a group
- Read results aloud against the pass line before discussing causes.
- For each failed test choose exactly one: change the idea, change the segment, change the price, or kill.
- Add the decision to `docs/02-architecture/decisions` as an ADR when it changes scope.

## Staleness
Assumption results age. Mark a date; if the test is older than a few months and the market moved
(new rival, price change), re-run the cheapest version before a large build decision.
