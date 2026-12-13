# Channels and deliverability

Provider names, prices and limits change; evaluate through `stack-selector` and note "verify live, as of
<date>, source <url>".

## Choosing channels
| Channel | Best for | Cost/risk | Consent and rules |
|---|---|---|---|
| Email | Receipts, security, invites, digests | Deliverability work, spam filtering | Transactional vs marketing distinction; unsubscribe for non-transactional |
| In-app | Activity, tasks, announcements | Needs a UI and storage | None beyond privacy |
| Web / mobile push | Time-sensitive, re-engagement | Permission prompt fatigue, platform quirks | Opt-in required by platforms; honour OS settings |
| SMS | Codes, urgent alerts | Per message cost, carrier rules, sender registration in some countries | Explicit consent; opt-out keywords; quiet hours; verify local law |
| Chat apps (Slack, Teams, WhatsApp) | Team alerts | Integration upkeep, approval processes | Tenant admin connects; per-app policies; template approval for some channels |
| Webhooks | System-to-system | Reliability work | See `integrations-webhooks` |
Default: email + in-app; add others when a real user need and budget exist.

## Email provider selection questions
Transactional vs marketing streams and pricing; sending limits and ramp-up; dedicated IP option and need;
region and data processing terms; webhooks for delivered, bounce, complaint, open/click (privacy of tracking);
template and testing tools; API quality and SDKs for your stack; suppression-list management; inbound
parsing if needed; logs retention; support quality. Keep a thin `Mailer` adapter and a fake for tests.

## Deliverability checklist
- [ ] Dedicated sending domain or subdomain (for example `mail.example.com`) separate from the main domain
      and, where possible, separate subdomains for transactional vs marketing.
- [ ] SPF record includes only your providers; DKIM keys published and rotated; DMARC policy published,
      starting with monitoring and moving to enforcement after reviewing reports.
- [ ] `From` address consistent and monitored; `Reply-To` is a real inbox or a clear no-reply decision.
- [ ] Bounce handling: hard bounce = suppress immediately; soft bounce = retry then suppress.
- [ ] Complaint handling: suppress and review the cause.
- [ ] Warm up volume gradually for a new domain or IP; avoid sudden spikes.
- [ ] Content: no URL shorteners, balanced text/image, valid HTML, working links, no deceptive subjects.
- [ ] List hygiene: confirm addresses (verify email at signup), remove inactive after policy period.
- [ ] Monitor reputation tools offered by mailbox providers and your ESP (verify which are available).
- [ ] Test inbox placement before launch with seed addresses at major providers.
- [ ] Tracking pixels and click tracking are optional; consider privacy and disable for transactional security mail.

## Rate limits and storm control
- Per recipient: no more than N emails per hour of the same template; collapse bursts into one.
- Per tenant: cap invites and notifications to stop abuse (a user sending invites to strangers is spam relay).
- Per provider: respect API quotas; queue with backoff (`background-jobs`).
- Circuit breaker: if bounce rate spikes, pause non-critical sending and alert.
- Invitation and share-by-email features must not allow arbitrary message text sent from your domain to arbitrary
  addresses without limits and abuse review.

## Push and mobile
Store device tokens per user per tenant context, remove on invalid-token responses, no sensitive content in the
payload (fetch details after tap), deep links re-check authorization, collapse keys for updates, quiet hours.

## SMS
Use for one-time codes or critical alerts only; consent captured with timestamp and wording; opt-out handling;
number registration and sender rules vary by country (verify); cap spend per tenant; never include secrets
beyond the short-lived code; consider authenticator or passkeys instead of SMS for MFA.

## Chat integrations
Per-tenant connection with scopes (`integrations-webhooks`); admin chooses channel and events; messages
contain only what the tenant's members may see; rate limit; handle revoked tokens by marking needs_reauth.

## Branding and custom domains
Tenant logo and name in templates: allowed fields only, escaped, size-limited. Custom sender domains per
tenant: guided DNS verification (SPF/DKIM), status checks, fallback to the platform domain, abuse review,
plan-gated. Never allow a tenant to set an arbitrary `From` without domain proof.

## Cost and metrics
Track per tenant: messages by channel, spend, bounce/complaint rate, unsubscribe rate, click-through for
product messages. Alert on anomalies. Tie SMS and heavy-volume channels to plan entitlements.
