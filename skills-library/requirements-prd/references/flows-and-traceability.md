# Flows, traceability and prioritisation

Read at steps 6-8.

## Flow pattern (Mermaid, illustrative)
```mermaid
flowchart TD
  A[Open invite screen] --> B{Role is admin?}
  B -- no --> C[Show no-permission state]
  B -- yes --> D[Enter email]
  D --> E{Valid and new?}
  E -- invalid --> F[Inline error, keep input]
  E -- already member --> G[Message: already in workspace]
  E -- ok --> H[Create invite, send email]
  H --> I{Email accepted?}
  I -- no --> J[Show retry, log failure]
  I -- yes --> K[Pending list updated]
```
Rules: every decision has all branches; every journey shows empty, error, no-permission and
limit-reached states; label the actor; keep each chart under about 15 nodes and split otherwise.

## Journeys to chart by default
1. Signup to first value (activation).  2. Invite and join.  3. Upgrade / downgrade.
4. Cancel and data export.  5. Password reset.  6. Main value action.  7. Support impersonation (if any).
Each flow links to the REQ ids it covers.

## Traceability table
| REQ | Title | Priority | FEAT | TEST | Status |
|---|---|---|---|---|---|
| REQ-014 | Invite teammate | Must | FEAT-007 | TEST-031..034 | Planned |
Rules: no REQ without FEAT unless Won't; no Completed status without TEST evidence; ids never reused.
A quick audit: list REQ ids in the PRD, then search the repo for each id in tests and feature docs.

## Prioritisation methods side by side
| Method | Good for | Weakness |
|---|---|---|
| MoSCoW | Fast cut for one release | Everything becomes Must |
| Value vs effort grid | Backlog sorting | Estimates are guesses |
| Score (reach, impact, confidence, effort) | Comparing many ideas | False precision; mark confidence honestly |
| Kano (basic, performance, delight) | Choosing delighters | Needs customer input |
Default: MoSCoW with a hard cap, then a value-vs-effort pass inside Should.

## MVP cut test
- Remove each Must; does the customer still get the one outcome from the brief? If yes, it was a Should.
- Count the tenant-safety work (isolation, permissions, export) as Must, not polish.
- Put billing in the cut only if the first customers pay in v1; otherwise manual invoicing is a documented stand-in.

## Change handling
Approved requirements change only through a change request (`CHG-###`) stating what, why, impact on
REQ/FEAT/TEST and approver. Removing behaviour needs approval and a deprecation note
(`regression-guard`). Keep a short changelog at the bottom of the PRD.

## Example stack notes (illustrative)
- Docs-as-code: PRD in markdown in the repo, reviewed in pull requests.
- Issue trackers: mirror REQ ids in issue titles so search links them.
- Spreadsheet export: only if stakeholders require it; the repo file stays the source of truth.

## Pitfalls
- Flows that show only the happy path.
- Traceability built once and never updated; update it in the same commit as the change.
- Mixing release plans and requirements in one list.
- Open questions hidden mid-document; put them at the top with an owner and date.

## Checklist
- [ ] Core journeys charted with error, empty, no-permission branches.
- [ ] Traceability has no orphans; Won't items listed with reason.
- [ ] MVP cut passes the "remove each Must" test.
- [ ] Open questions listed first, each with owner and due date.

## Reading a flow with the team
Walk each chart with one role at a time: "as a member, as an admin, as someone from another
workspace". Any step where the answer is "not sure" becomes an open question with an owner.
