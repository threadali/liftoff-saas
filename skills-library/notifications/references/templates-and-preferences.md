# Templates, preferences and the notify pipeline

## Message inventory (put in `docs/` and keep current)
| Event | Audience | Category | Channels | Template id | Frequency cap | Notes |
|---|---|---|---|---|---|---|
| user.signup | new user | transactional | email | auth.verify_email | 1 per 5 min | link expires 24h |
| member.invited | invitee | transactional | email | team.invite | per invite | tenant name shown |
| billing.payment_failed | owners, billing | transactional | email, in-app | billing.dunning_1..3 | per retry | no card data |
| export.ready | requester | product | in-app, email | export.ready | once | expiring link |
| comment.mention | mentioned user | product | in-app, email, push | activity.mention | digest after 3 | preference |
| weekly.digest | members | product | email | digest.weekly | weekly | preference, local time |
| promo.* | contacts with consent | marketing | email | marketing.* | per campaign | separate system |

## The pipeline
```
event -> notify(event, recipients, data) -> resolve recipients (verified members of tenant)
      -> per recipient: category rules + preferences + quiet hours + dedupe key
      -> create notification row(s) -> enqueue channel jobs -> provider -> status callbacks
```
- Dedupe key: `(event_id, recipient_id, channel)` unique; replays are no-ops.
- Recipients are resolved server-side from membership, never from client-supplied lists of ids or emails.
- `notification` row: tenant_id, recipient_id, template, channel, status (queued, sent, delivered, bounced,
  failed, suppressed), provider_message_id, created_at, read_at (in-app). Keep body content minimal; store
  template id + data references, not rendered bodies with personal data longer than needed.

```ts
// TypeScript, illustrative
await notify({ event: 'export.ready', eventId: exp.id, tenantId, recipients: [exp.requestedBy],
               data: { exportId: exp.id }, category: 'product' });
```
```python
# Django, illustrative
notify(event="member.invited", event_id=invite.id, tenant=tenant, recipients=[invite.email_recipient], category="transactional", data={"invite_id": invite.id})
```
```php
// Laravel, illustrative: use Notification classes + channels, with a notification_log table for dedupe
Notification::send($recipients, (new ExportReady($export))->afterCommit());
```

## Template engineering
- Templates live in the repo (not editable in a database by anyone), versioned, reviewed like code.
- Variables are typed and escaped for the output context (HTML, plain text, URL); user-generated text never marks up the layout.
- Layout: one base layout, small number of blocks, mobile-first single column, 600px max, readable without images,
  dark-mode friendly colours, descriptive link text, one primary call to action.
- Plain-text alternative is mandatory and meaningful (not stripped HTML).
- Subject lines: specific, under about 60 characters, no tenant secrets; preheader text set.
- Previews: a dev route or command renders every template with sample data; snapshot tests detect accidental changes.
- Accessibility: alt text, sufficient contrast, real text for important content, semantic headings.
- Footer: who sent it and why ("You got this because you are a member of <Tenant>"), preference link, postal
  address if required for marketing in the target countries (verify with counsel).

## Localization
Message catalogue per locale, ICU-style plural and gender rules from a maintained library, dates and
currency formatted by locale and the recipient's time zone, fallback locale defined, right-to-left support
if needed. User locale preferred over tenant locale for personal messages; tenant locale for tenant-wide notices.

## Preferences data model
```
notification_preference(user_id, tenant_id, category, channel, enabled, frequency[instant|daily|weekly], quiet_hours)
tenant_notification_default(tenant_id, category, channel, enabled)       -- admin sets org-wide defaults
suppression(address_hash, channel, reason[bounce|complaint|unsubscribe|manual], created_at)   -- global per address
```
Resolution order: hard suppression > category rule (transactional bypasses preferences but not suppression for
bounces) > user preference > tenant default > system default. Show a preferences page with plain labels
("Mentions of me", "Weekly summary"), per-channel toggles, and a live explanation of what is always sent.

## Digests
Collect events into a `pending_digest` table per recipient; a scheduled job (per recipient time zone) builds one
message, skips empty digests, marks items included, and links to the notification center. Avoid sending a
digest and the instant messages for the same events.

## In-app notification center
Tenant-scoped list with unread count, mark read, mark all read, deep links that re-check permissions,
pagination, retention (for example 90 days), realtime push over an authorized channel (`tenancy-architect`
channel rule). Unread counts are cached per user per tenant and invalidated on change.

## Unsubscribe links
Signed token per (recipient, category), no login required, honoured immediately, confirms with a single page;
list-unsubscribe headers on non-transactional email (see compliance file). Never require re-entering a
password to stop marketing.
