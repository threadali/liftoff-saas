---
name: notifications
description: Build transactional email, in-app, push, SMS and chat notifications with templates, preferences, digests, deliverability, consent and tenant branding. Use when sending any message to users, designing a notification center, or fixing emails landing in spam.
---
# Notifications

Every message is a promise (it will arrive, once, to the right person, about the right tenant) and a
liability (privacy, consent, spam rules). Design one pipeline for all of them.

## Procedure
1. **Inventory messages** in a table: event, audience, channel(s), category, urgency, template id, owner.
   Categories: **transactional** (auth, billing, invites, security: always sent), **product** (activity,
   mentions, digests: preference-controlled), **marketing** (consent required, separate system and
   unsubscribe, not sent from the transactional stream).
2. **One entry point** `notify(event, recipients, data)` that decides channels from preferences and sends via
   background jobs (`background-jobs`); idempotent per (event id, recipient, channel).
3. **Templates** in code, versioned, localized, with a plain-text part for email, preview and test render
   (`references/templates-and-preferences.md`).
4. **Channels**: email first; in-app notification center next; push, SMS and chat only where users ask and
   cost/consent allow (`references/channels-and-delivery.md`).
5. **Deliverability**: verified sending domain, SPF/DKIM/DMARC, separate streams for transactional and
   marketing, bounce and complaint webhooks feeding a suppression list, warm-up, list hygiene.
6. **Preferences**: per user per tenant per category and channel; one-click unsubscribe for non-transactional;
   quiet hours; digest frequency; admin-level defaults per tenant.
7. **Tenant rules**: branding or custom sender domains only if the PRD asks; never leak one tenant's name,
   users or data into another's message; recipients are verified members of the tenant.
8. **Safety**: no secrets or long-lived tokens in messages; links expire; user-supplied text escaped; rate
   limits and de-duplication to avoid storms; cost caps on SMS and push.
9. **Observe**: delivery status per message, bounce/complaint rates, template errors; retention of bodies minimal.
10. **Test** with a fake mail catcher and the checklist in `references/testing-and-compliance.md`.

## Questions for the user (with defaults)
- "Which messages must always arrive, and which can people switch off?" Default: security, billing and
  invites always; everything else switchable.
- "Should emails look like your brand, or each customer's brand?" Default: your brand; customer branding later.
- "Do you also want a bell-icon inbox inside the app?" Default: yes, same events as email.
- "Will you send newsletters or promotions?" Default: no, keep marketing separate and consent-based.

## Done when
- Each inventory row has a template, trigger, preference rule and test.
- A test signup and invite send real-looking emails to a fake inbox; the plain-text part reads well.
- Duplicate events produce one message; unsubscribed users get none of the optional kind.
- Bounces and complaints suppress future sends; the domain passes SPF, DKIM and DMARC checks.
- No cross-tenant content appears in any message; links point to the right tenant.

## Load more
- `references/templates-and-preferences.md`: inventory template, template engineering, localization, preferences data model, digests, code for three stacks.
- `references/channels-and-delivery.md`: email deliverability, in-app, push, SMS, chat, provider selection questions, rate limits and costs.
- `references/testing-and-compliance.md`: consent and unsubscribe rules to verify, test list, pitfalls.
- Related: `auth-identity` (auth emails), `billing-subscriptions` (dunning), `onboarding-flows`, `compliance-privacy`.
