# Communication, notes and status reports

## Audience matrix
| Audience | Wants | Format | Frequency |
|---|---|---|---|
| End users | what is new, what changed for me | in-app notice, short notes page | per meaningful release |
| Tenant admins | changes to permissions, billing, data, integrations; action needed | email plus notes page | per release with admin impact |
| API/integration developers | breaking and additive changes, dates | API changelog, email | every change |
| Support | what to say, known issues, where to look | internal brief | before release |
| Owner/investors | progress, risk, decisions | one-page status | every 2 weeks |
| Team | detailed changes, ops notes | changelog, release record | every release |

## User release notes
- Title with the benefit, not the feature name. First sentence says who is affected.
- Show what to do, if anything ("Nothing to do" is a valid line).
- Screenshots only when they help; check they show no real customer data.
- Dates for anything ending (old behaviour, old API).
- Keep a short "Known issues" line; honesty builds trust.

## In-app announcements
Targeted by role and plan (server decides who sees it), dismissible, shown once, never blocking
work. Maintenance and incident notices go to the status page as well. A new-feature announcement
tied to a flag (`feature-flags`) is shown only to tenants who actually have it.

## Deprecation notice template
Subject: "<Thing> will change on <date>". Body: what changes, why, who is affected (how they can
check), what to do, where to get help, date of removal, date of reminder. Send at 90, 30 and 7 days
for removals (adjust to contracts); log each send. Tie to `CHG-###`.

## Status report template (`product/05-progress/status-report.md`)
1. Summary (3 sentences a non-technical reader understands).
2. Done since last report (each with evidence link).
3. Next (with intended dates; mark estimates as estimates).
4. Blocked / risks (owner, impact, mitigation).
5. Decisions needed from the owner (with recommended default).
6. Metrics (only measured numbers, with source and date; otherwise `Unknown`).
Use only the status words from the documentation rule.

## Example A: release note (illustrative)
"Invite teammates faster. Admins can now paste several emails at once. Nothing to do; the new box
appears on the Team page. (FEAT-051)"
## Example B: breaking change
"The `/v1/items` list now returns 50 items per page instead of all items. Update your integration
by 2027-02-01; the old behaviour stays until then. Migration guide: <link>."
## Example C: incident follow-up
"On <date> for <duration> some users could not sign in. Cause: <plain>. Fixed. What we changed: <list>."

## Tone rules
Plain words, active voice, no jargon, no hype, no promises of dates you do not control, no names of
customers, no internal ids in customer-facing text (ids stay in internal notes).

## Pitfalls
- Marketing language that overpromises.
- Telling everyone about an admin-only feature.
- Removing something without the dated notice.
- Status reports that are all green with no evidence.
- Announcing before the rollout reaches everyone (flags, staged rollout).

## Test checklist
- [ ] A non-technical reviewer can explain the notes back in their own words.
- [ ] Every date in the notes appears in the roadmap or CHG record.
- [ ] Targeted announcements verified: a tenant without the feature does not see it; tenant A's
      announcement never appears for tenant B unless intended.
- [ ] Notes contain no customer names, emails or private screenshots.
- [ ] Status report numbers all have a source and date.
