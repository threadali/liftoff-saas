---
name: plain-to-spec
description: Turn a request written in everyday words into a precise web-developer spec before any build, and explain technical terms back in plain words. Use on any feature request, change or bug report that is not already precise, or when the user asks what a technical term means.
---
# Plain to spec

The user speaks in everyday words. Restate the request precisely, get a yes, then build. Never start coding from a vague sentence.

## Output (keep it short; one block per request)
**You said:** their words, quoted in one line.

**In developer terms:**
- Feature name and one-line user story ("As a ..., I want ..., so that ...").
- Parts touched: UI screen, route, API endpoint, database table, background job, webhook.
- Data: fields and where they live.
- Who may do it: auth, role/permission, and scope (account at Solo; organisation at Teams/Enterprise, see `project.yml -> level`).
- Edge cases: empty, error, slow, abuse, two devices, deleted data.
- Acceptance criteria as Given / When / Then (two to five).
- Non-functional notes: security, speed, privacy, cost, accessibility.

**Questions** (max 3, each with a recommended default): plain words, say what each answer changes.

Then stop and wait for "yes" or changes. After "yes" hand over to `feature-builder`.
Skip the block only for trivial, already precise requests (a typo, a colour).

## Worked examples
1. *"Make the login remember me."* Persistent session: long-lived refresh token in an httpOnly,
   Secure cookie, rotated on every use, revoked on logout and password change. Idle timeout 30 days,
   absolute timeout 90 days; step-up check (password again) before billing or email changes.
   Touches: login form checkbox, session/token table, auth middleware. Given a ticked box, when the
   browser restarts, then the user is still signed in; given a stolen old token, then it is rejected.
   Question: how long should "remembered" last? Default 30 days idle.
2. *"Let my team see each other's stuff."* Organisation-scoped read permission: records carry the
   organisation id, members of that organisation may read them, nobody outside may (including by
   guessing ids). Touches: membership table, a role (viewer/editor), scoped queries, a cross-tenant
   negative test. Given two members of one organisation, when A opens B's item, then it loads; given a
   member of another organisation, then 404. Question: read only, or edit too? Default read-only.
   (Needs level Teams; at Solo, offer the upgrade path instead.)
3. *"Send people a reminder if they forget."* Scheduled background job plus notification
   preferences. Define "forget" (no login in N days, unpaid step, unfinished onboarding); job runs
   daily, skips anyone who already acted or opted out, sends at most one per N days, every email has an
   unsubscribe link and a preference toggle. Touches: job, `notification_preferences` table, email
   template, sent-log for dedupe. Questions: what counts as forgetting, how often? Default 3 days, max
   2 reminders.
4. *"The page is slow."* Measure before changing anything: server response time (TTFB), page load
   (LCP), slow queries, the same query repeated per row (N+1), missing indexes, uncached repeated
   work, oversized images or scripts. Output a short measurement plan, then ranked fixes with expected
   gain. Acceptance: Given the page with 1,000 rows, when loaded on a mid-range phone, then LCP is
   under 2.5 s. Question: which page, and slow for everyone or only some users? Default: the most used page.

## Reverse mode
When the user meets a term (RLS, webhook, idempotency, N+1), explain it in two plain sentences with
an everyday comparison, then say what it means for their product. No jargon in the explanation.
