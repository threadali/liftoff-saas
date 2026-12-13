# Explaining stack decisions to a non-technical owner

## Principles
- Lead with the outcome: monthly cost, speed to launch, how easy it is to change later, who can fix it.
- One recommendation, one alternative. Not a menu of eight.
- Use comparisons from daily life, then the real term in brackets once.
- Never present a price or limit without a date and where it came from.
- Say what you are unsure of. Mark assumptions and offer to test them cheaply.

## Plain-words dictionary (use as needed)
| Term | Say |
|---|---|
| Framework | A ready-made foundation so we do not build login, forms and pages from scratch |
| Database | The organised filing cabinet where customer information lives |
| Hosting | The computer that is always on and serves your product |
| Serverless | Pay only when someone is using it; no machine to look after |
| Managed service | Someone else runs and fixes it for a monthly fee |
| Self-hosted | We run it ourselves: cheaper, but we carry the repairs |
| Vendor lock-in | How hard and costly it is to switch away later |
| API | A way for two programs to talk to each other |
| Cache | A short-term memory that makes repeated things fast |
| Queue | A to-do list for background work, so users do not wait |

## Cost forecast table (fill with dated numbers)
| Item | Launch month | At 100 customers | At 1,000 customers | Source and date |
|---|---|---|---|---|
| Hosting | | | | |
| Database | | | | |
| Email | | | | |
| Auth | | | | |
| Payments (percentage of revenue) | | | | |
| Monitoring | | | | |
| AI usage (if any) | | | | |
| Total | | | | |
State the main driver of growth in cost (users, storage, usage) and the point where a cheaper
alternative becomes worth the effort.

## The decision conversation (three questions at most per message)
1. Priorities: "Is it more important to launch fast, keep costs low, or stay free to move later?"
   Recommend: launch fast, record exit paths.
2. Risk: "Is there anything about your customers (country, industry, size) that needs special handling?"
   Recommend: tell me if so; otherwise standard.
3. Approval: "Here is the recommended stack and one alternative. Approve the recommended one?"

## What the owner should receive at the end
- A one-page summary: what we chose, why, monthly cost today and later, what could force a change.
- The detailed tables for the developer or later contractor (stack-decision file).
- A review date and what will be re-checked on it.

## Exit plans in plain terms
For each important layer write one sentence: "If we ever need to leave X, we would export Y in format Z,
and it would take about N days of work." If you cannot write that sentence, the lock-in is higher than
you think, so say so before the decision.

## Honesty rules
- If you did not research it, do not recommend it.
- If two options are close, say so, and choose the one the team already knows.
- If the owner's preferred tool is weaker for this project, say it once with evidence, then respect the decision and record it.
- If the stack must change later, treat it as normal planned work, not a failure.
