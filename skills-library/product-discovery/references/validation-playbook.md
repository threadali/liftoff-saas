# Validation playbook

Read when judging whether an idea deserves build time. Goal: the cheapest evidence that could
change your mind. Last reviewed 2026-12-13; method notes are timeless, tool names are not.

## Evidence ladder (weakest to strongest)
| Level | Evidence | What it proves | Cost |
|---|---|---|---|
| 0 | Your own belief, friends' praise | Nothing | free |
| 1 | Strangers describe the problem unprompted | Problem exists | low |
| 2 | They show their current workaround (sheet, email chain, paid tool) | Problem is painful enough to act on | low |
| 3 | Waitlist from a cold channel with a clear promise | Interest in your framing | low |
| 4 | Pre-order, deposit, signed letter of intent, paid pilot | Willingness to pay | medium |
| 5 | Repeat usage and renewal of a manual version | Real value | high |

Rule: a verdict of PROCEED needs at least level 2 on the main problem and a plan to reach level 4.

## Methods, side by side
| Method | Best when | Trade-off |
|---|---|---|
| Problem interviews (5-10) | Segment unclear | Slow; people are polite. Ask about past behaviour, not future promises |
| Concierge MVP (you do it by hand) | Service can be manual | Does not prove it scales; proves value fast |
| Landing page + waitlist | Channel is known | Measures the headline, not the product |
| Pre-sell / paid pilot | B2B with reachable buyers | Hard to do, strongest signal |
| Clickable prototype | Workflow is the risk | Costs design time; people click politely |
| Competitor review mining | Market exists | Shows complaints, not your edge |

## Interview rules
- Ask: "Tell me about the last time you did X." "What did you do next?" "What did that cost you?"
- Never pitch in the first half. Never ask "would you use this?".
- Record verbatim quotes in the brief with date; count how many people said it.
- Stop when three consecutive conversations add no new pain.

## Kill criteria (write before testing)
Example thresholds - set your own: fewer than 3 of 10 interviewees run a workaround; fewer than
2 of 10 agree to a paid pilot at the stated price; the best competitor already solves it free.
If a threshold is missed, the default verdict is PIVOT or KILL, not "test again with a nicer page".

## B2B SaaS specifics
- Separate user, buyer and approver. A tool users love but nobody can approve stalls.
- Ask who signs, what budget line pays, and what they stop paying for if they buy this.
- Multi-tenant products: ask early whether customers need data separation by team or by company;
  it shapes tenancy later (`tenancy-architect`). Record the answer, do not decide it here.

## Pitfalls
- Counting friendly feedback as demand.
- Building before naming the first ten customers.
- Averaging segments: "small businesses" is not a customer.
- Market-size slides with invented numbers. Use bottom-up: reachable buyers x price, with sources.
- Treating KILL as failure; it saves months.

## Checklist before writing the verdict
- [ ] Each claim in the brief has evidence level 0-5 next to it.
- [ ] Thresholds were written before the test ran.
- [ ] At least one disconfirming finding is listed honestly.
- [ ] A named first-customer channel exists.
- [ ] Open questions are at the top of the brief.
