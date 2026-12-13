# Analytics pitfalls and test checklist

## Pitfalls
1. **Counting events instead of tenants.** One busy user inflates "activation". Count distinct tenants.
2. **Tenant id from the client.** A forged payload pollutes another tenant's data. Derive on server.
3. **Revenue from events.** Retries and refunds make event revenue wrong. Use billing records.
4. **Renamed events.** Dashboards silently go flat. Version the plan, retire old names with a date.
5. **PII in properties.** Emails and free text leak into a vendor and break deletion requests.
6. **No deletion path.** You cannot honour a request if you cannot find the subject's rows.
7. **Staff and test traffic in metrics.** Exclude impersonation, internal tenants and seed data (flag the tenants).
8. **Timezones.** Store UTC; define "day" and "week" boundaries once; label dashboards.
9. **Survivorship in retention.** Include churned tenants in the denominator.
10. **Percent on tiny samples.** Show counts and a small-sample note.
11. **Ad-blocked client events** treated as complete. Compare against server-side counts.
12. **Vanity metrics** (page views, signups) steering decisions instead of activation and retention.
13. **Experiment peeking.** Stopping when the chart looks good gives false winners.
14. **Dashboards without a source or date.** Nobody can tell if they are stale.
15. **Unbounded growth.** Set retention for raw events (for example 13 months, decide with the owner) and roll up.

## Test checklist
Unit
- [ ] `track()` rejects unknown events and missing required properties.
- [ ] Properties containing blocked keys (email, password, token) are rejected or stripped.
- [ ] Consent off means client events are not sent.
Integration
- [ ] Each critical event (signup, activation, invite, upgrade, cancel, core action) is written once after the action; a retry does not duplicate (same `event_id`).
- [ ] A failed business action writes no event.
- [ ] Outbox row is created in the same transaction; killing the worker mid-send loses nothing.
Cross-tenant negatives
- [ ] Logged in as tenant A, the usage endpoint returns zero rows of tenant B even when passing B's id in query or body.
- [ ] Event with a forged `tenant_id` in the payload is stored under A (session value) or rejected.
- [ ] Cache and export files for A never contain B's rows (run both tenants in sequence).
- [ ] Staff cross-tenant reporting needs the staff role and leaves an audit entry.
Data quality
- [ ] Daily check job flags a zero-count critical event.
- [ ] Billing reconciliation script prints paying tenants and MRR from both sources, difference shown.
Privacy
- [ ] Deleting a user removes or anonymises their analytics rows and triggers the vendor deletion call.
- [ ] No event property in the sample export matches an email or phone pattern.
Docs
- [ ] The tracking plan lists every event found by grepping the code for `track(`; no extras either way.

## Review questions before sign-off
1. If this dashboard number surprised the owner, could they trace it to rows in under 10 minutes?
2. If one vendor disappeared tomorrow, what would be lost?
3. Which event would hurt most if it silently stopped firing, and is it monitored?
4. Does any property let a reader identify a person who has not consented?
5. Is there at least one decision this data has already changed? If not, trim events.

## Quick cleanup routine (quarterly)
- List events with no query using them in 90 days; propose retiring them (needs owner approval).
- Check the share of events from client versus server; investigate big shifts.
- Re-read consent text against what is actually sent.
- Verify retention jobs actually delete (count rows older than the retention limit; expect zero).

## Failure stories to recognise
- "Signups doubled" after a release: a duplicate `account_created` fired on page refresh. Fix: fire server-side once, dedupe on `event_id`.
- "Churn is zero": cancelled subscriptions kept status active until period end and were never re-checked. Fix: snapshot state daily and define churn at the end date.
- "Retention fell off a cliff": the core action was renamed and the old name stopped firing. Fix: plan changes reviewed, alerts on zero counts.
- "One huge customer is our growth": a single tenant imported 50,000 records. Fix: cap per-tenant contribution or show median next to totals.
- "Dashboard disagrees with the invoice": events were used for revenue. Fix: read billing data.
- "A customer asked what we know about them": no way to list their events. Fix: an export query by `user_id` and `tenant_id`, tested.

## Evidence to attach to the done report
- Output of the tracking-plan versus code comparison.
- Test run output for the event and cross-tenant tests, exactly as printed.
- The reconciliation printout with the date and both sources.
- A screenshot of one dashboard showing its source and as-of line.

## Minimal acceptance run (do this by hand once)
1. Create a fresh test tenant and a second one.
2. Sign up, create the first project, invite a user, perform the core action in tenant A.
3. Open the events table or dashboard: expect each step exactly once, all with tenant A's id.
4. Repeat one step with a refresh or a retry: expect no duplicate.
5. Switch to tenant B: expect none of A's rows visible anywhere, including exports.
6. Cancel the test subscription in the provider's test mode: expect the revenue snapshot to change the next day.
7. Delete the test user: expect their analytics rows gone or anonymised.
8. Run the tests from the checklist and paste the printed summary into the report.
9. Keep the screenshot and printouts with the report, not in chat only.
10. Re-run the whole checklist after any fix.
