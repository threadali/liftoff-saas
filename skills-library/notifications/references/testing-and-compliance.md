# Notification tests and compliance checks

This file lists engineering checks, not legal advice. Rules differ by country and by message type: confirm
with counsel and verify live (date and source) before launch.

## Consent and unsubscribe checks (marketing and optional product mail)
- [ ] Consent captured with timestamp, source and wording; double opt-in where the audience requires it.
- [ ] Visible unsubscribe in every non-transactional message; one click; honoured promptly.
- [ ] List-unsubscribe header (one-click form) on non-transactional mail (verify current mailbox-provider requirements).
- [ ] Sender identity and postal address shown where required.
- [ ] Suppression list respected across all systems and tenants for the same address and category.
- [ ] Transactional messages stay transactional: do not slip promotional content into receipts or security mail.
- [ ] Data processing terms with the email/SMS providers; data location understood.
- [ ] Right to erasure: deleting a user removes personal data from notification tables and provider records where possible.

## Test list
Pipeline
1. Same event delivered twice -> one notification per recipient and channel.
2. Recipient not a member of the tenant -> not sent (and no information leaked in the error).
3. Preference off for a product category -> suppressed and logged as `suppressed`; transactional still sent.
4. Hard bounce webhook -> address suppressed; next send is blocked; soft bounce retried then suppressed.
5. Complaint webhook -> suppression and alert.
6. Quiet hours and digest: events within the window are batched into one digest at the local time; empty digests skipped.
7. Provider failure -> retry with backoff, then `failed` and alert; no duplicate on recovery.

Content
8. Every template renders with sample data in all locales; missing variable fails the test, not production.
9. User-supplied text containing HTML/script is escaped in HTML and URL contexts.
10. Plain-text part exists and contains the call-to-action link.
11. Links: tenant-aware, expiring where needed, point to the configured base URL (not the request Host header).
12. Snapshot tests for subject lines and key copy; visual check of the HTML in two or three client renderers.

Tenancy and security
13. Messages for tenant A never include B's name, data or branding; template data is built through the scoped path.
14. Invitation emails contain no more than the invite link and tenant name; token single-use and expiring.
15. Rate limits: a user triggering 100 invites in a minute is capped; the cap is per user and tenant.
16. Unsubscribe token cannot be reused to change another user's preferences.
17. In-app: A cannot read B's notifications; mark-read by id checks ownership; realtime channel authorized.
18. Logs contain ids and statuses, not bodies with personal data.

Use a fake mailer capturing messages in memory; no real sends from tests or staging unless to allow-listed addresses.

## Example: dedupe and preference test (Python, illustrative)
```python
def test_optional_mail_respects_preference(tenant, user):
    set_pref(user, tenant, "activity", "email", enabled=False)
    notify(event="comment.mention", event_id="e1", tenant=tenant, recipients=[user], category="product", data={})
    notify(event="comment.mention", event_id="e1", tenant=tenant, recipients=[user], category="product", data={})
    assert mailbox.count() == 0 and Notification.objects.filter(status="suppressed").count() == 1
```

## Operations
- Dashboard: sends, delivered, bounced, complained, suppressed, queue age, provider errors, by template.
- Alert: bounce rate above a threshold, complaint spikes, queue age, provider outage.
- Runbook: pause a template or channel with a flag; resend after a fix using the replay tool; handling a
  customer's "I never got the email" (check suppression, bounce reason, spam folder tips).
- Template changes go through review; a bad send is permanent. Use a staging recipient list for new
  templates and a kill switch for campaigns.

## Pitfalls
- Sending from the same domain and stream for marketing and security mail, so a spam wave blocks password resets.
- Rendering personal data in subject lines.
- Building links from the request Host header (reset-link poisoning).
- Letting users send arbitrary text to arbitrary addresses (spam relay).
- Forgetting the plain-text part, or timezone handling in digests.
- Retrying non-idempotent sends without a dedupe key.
- Ignoring bounce webhooks until reputation is damaged.
- Storing rendered emails (with tokens in links) in logs.
- No unsubscribe path in "just a notification" emails that are actually optional.
