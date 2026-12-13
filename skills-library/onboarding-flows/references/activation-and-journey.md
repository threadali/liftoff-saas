# Activation and the first-run journey

## Defining activation
Activation = a behaviour (not a click on "next") that predicts retention. Method:
1. List candidate actions that deliver the core value ("created a project", "connected a source", "invited a teammate").
2. With existing data (or interviews when there is none), compare retained and churned customers: which
   action within the first week separates them?
3. Pick one action plus a threshold and a time window ("3 reports viewed in 7 days"). Keep it simple enough to explain.
4. Record it: event name, definition query, target rate, owner. Revisit after real data exists.
Without data, mark the definition "hypothesis" and review after the first 100 signups.
Related ideas (only after the main one): setup complete, first teammate active, first paid conversion.

## Journey map (fill for each segment)
| Stage | User goal | Screen | Friction risks | Metric |
|---|---|---|---|---|
| Arrive | Understand the promise | Landing / pricing | Unclear value, long form | Visit to signup rate |
| Sign up | Get in fast | Signup | Too many fields, forced verification before value | Signup completion |
| Verify | Prove email | Email link | Delivery, spam, link prefetch | Verification rate and time |
| Create workspace | Name the account | One short form | Jargon, many options | Completion, duplicates |
| First value | Do the core thing | Guided action | Blank states, config walls | Activation rate, time to value |
| Expand | Invite, connect | Checklist | Asked too early | Invite rate |
| Convert | Pay | Billing | Surprise limits, card friction | Trial to paid |
| Return | Come back | Email, in-app | No reason to return | Week-2 retention |

## Segments and entry points
- **New owner**: guided path to activation, trial start, checklist.
- **Invited teammate**: never sees "create workspace"; sees the tenant name, their role, and the one thing
  their teammates need from them; short tour of their area only.
- **Returning user, new device**: straight to the app; no repeated onboarding.
- **Enterprise / SSO**: arrives via IdP; admin setup path (domain, SCIM, roles) separate from member onboarding.
- **Agency or consultant setting up for a client**: allow creating a workspace on behalf with later ownership transfer.
- **Migration from another tool**: import first (`integrations-webhooks`, `file-storage`), show progress, validate, then the aha moment.
Ask one or two profiling questions at most ("What are you using this for?") only if the answer changes what you
show; otherwise skip. Never ask for information you will not use.

## Step budget rules
- Every field must change what the user sees next, or it moves later.
- Social/SSO sign-in reduces steps; email verification may follow rather than precede first value when the risk is low
  (decide with security; some products must verify first).
- Progress indicator for multi-step flows; allow back; remember answers; resume where left off after logout.
- One primary action per screen; skip is always visible for optional steps.
- Do not ask for a card before value unless the model demands it.

## Guidance patterns
| Pattern | Use when | Avoid |
|---|---|---|
| Empty state with primary action | Always, for every list | Generic "No data" |
| Setup checklist | 3-6 meaningful steps | Fake progress, 15 items |
| Short tour (3-5 stops) | Non-obvious interface | Blocking modals on first load |
| Contextual hint/tooltip | Feature appears when relevant | Repeating after dismissal |
| Template or sample data | Blank-page problem | Mixing with real data |
| Video or doc link | Complex domain steps | As a substitute for good UI |
| Live chat or booked call | High-touch or expensive plans | Interrupting self-serve flows |
Everything dismissible, and dismissal is remembered server-side per user.

## Copy and tone
Write the next step as a verb ("Create your first project"), explain why it matters in one sentence, use the
customer's words, avoid internal terms, show examples. Confirmation screens say what happens next. Errors
tell how to fix. Celebrate activation briefly without blocking.

## Empty states
Name what the area is for, what appears here, one primary action, optional secondary (import, sample data),
illustration optional. Different message for "no results for these filters". See `ui-design-system`.

## Accessibility and internationalisation
Keyboard-operable wizards, focus management on step change, announced progress, no time limits on steps,
translatable copy, name fields without assumptions, address and phone formats per country.

## Checklist model (server-side)
```
onboarding_item(tenant_id, key, status[todo|done|skipped|na], completed_by, completed_at)
onboarding_state(tenant_id, user_id, dismissed_at, last_step)
```
Items complete from real events (project created, member invited), not from clicking a box. Per-tenant items
(connect data) vs per-user items (take the tour) are separate. Admin-only items are hidden from members.

## Product decisions to record (ADR or decisions log)
Activation definition; trial model; verification timing; sample data policy; whether invitees can create tenants;
who may skip steps; what happens to abandoned signups (reminder cadence, deletion after N days).
