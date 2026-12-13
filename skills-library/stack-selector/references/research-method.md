# Research method for stack choices

## Source quality ladder (use the highest rung available)
1. Official docs, pricing page, release notes, changelog, status page, security page.
2. The project's repository: last release date, last commit, open vs closed issues, licence file,
   contributor spread, archived flag.
3. Independent benchmarks or post-mortems with method published.
4. Practitioner write-ups (dated within the last year, written by users not sellers).
5. "Top 10" lists and vendor comparison pages: treat as leads only, never as evidence.
Prefer two independent confirmations for any claim that changes the decision.

## Search recipe (example queries; always include the current year)
- "<need> for multi-tenant SaaS <year>"; "<candidate> pricing <year>"; "<candidate> licence change";
  "<candidate> vs <candidate> production experience"; "<candidate> outage OR incident"; "<candidate> migrate away".
- Look for what goes wrong at scale and in exit: complaints are more informative than praise.
- A failed fetch: do not retry the same URL; use another source and note the gap.

## Per-candidate fact sheet (fill every row; "unknown" is allowed, guessing is not)
| Field | Value | Source URL | Checked on |
|---|---|---|---|
| Latest stable release and date | | | |
| Maintenance signal (commits/releases in the last 6 months) | | | |
| Licence and recent licence changes | | | |
| Pricing model, free tier, the limit that bites first | | | |
| Hosting model (managed / self-host / both) and regions | | | |
| Multi-tenant features (row policies, orgs, per-tenant quotas) | | | |
| Security and compliance attestations claimed (verify the report is real and current) | | | |
| Data export and exit path | | | |
| Known hard limits (size, connections, rate, payload) | | | |
| Team familiarity (from kickoff) | | | |

## Scoring sheet
Score 1-5 per criterion, multiply by weight, add up. Show the arithmetic. Then sanity-check: does the
winner match intuition? If not, find which score or weight drives it and discuss it with the user instead
of hiding it. A narrow margin (under 5 percent) means choose by familiarity and exit cost.

| Candidate | Fit (25) | Familiar (15) | Cost (15) | Ops (10) | Scale (10) | Ecosystem (10) | Security (10) | Lock-in (5) | Total |
|---|---|---|---|---|---|---|---|---|---|

## Red flags that disqualify or demand an ADR
- No release or commit in 12 months for a core dependency.
- Licence changed to one that restricts your intended use (read the actual text; ask counsel when unsure).
- A single maintainer for a critical path, with no funding or governance.
- Pricing that scales with a metric you cannot control (per-user pricing with open signup).
- No export path for customer data.
- Marketing claims without a documented limit table.
- Features required for your tenancy model missing (for example no row-level policies when pooled tenancy was chosen).

## Decision record format (goes in stack-decision.md and the ADR)
```
Layer: <name>          Decided on: <date>        Review by: <date>
Chosen: <product + version range>   Why: <3 lines tied to weights>
Alternatives: <name: pick instead if ...>
Rejected: <name: reason>
Sources: <URL, date checked> x N
Assumptions: <labelled>     Exit plan: <what it takes to leave, estimated effort>
```

## Staleness rules
Anything older than the `review_by` date, or any version/price older than 90 days when it is about to
drive a purchase, is re-checked before use. Put the date next to every number; never present a figure
without one. If browsing is unavailable in the session, say so, give the criteria and questions only,
and mark the choice "unverified".
