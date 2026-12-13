# Tenant creation, invites, trials and lifecycle messages

## Transactional signup
One transaction creates: user (if new), tenant, owner membership, default settings, plan/trial record,
onboarding state, and an outbox row for follow-up jobs (welcome email, sample data). Use an idempotency key
(client-generated per form render, or derived from user id) so double submit, refresh and retries return the
same tenant. Slugs: generate and check uniqueness with a unique constraint; handle collisions by suffixing;
reserve words (admin, api, www, billing). Do not let a tenant name become an identifier without validation.
```sql
-- illustrative uniqueness and idempotency
CREATE UNIQUE INDEX tenant_slug_uq ON tenant (slug);
CREATE UNIQUE INDEX signup_request_uq ON tenant_signup (request_id);
```
```ts
// TypeScript, illustrative
return db.transaction(async (tx) => {
  const existing = await tx.signup.findByRequestId(requestId); if (existing) return existing.tenant;
  const tenant = await tx.tenant.create({ name, slug: await uniqueSlug(tx, name), plan: 'trial', trialEndsAt });
  await tx.membership.create({ tenantId: tenant.id, userId, role: 'owner' });
  await tx.outbox.add('tenant.created', { tenantId: tenant.id });
  return tenant;
});
```
Python and PHP follow the same shape with their transaction helpers (`transaction.atomic`, `DB::transaction`).
Anything slow (sample data, emails, provisioning a silo) runs from the outbox as a job and the UI shows progress.

## Invite flow in onboarding
1. Prompt after the first value ("Invite a teammate to review this").
2. Invite creation checks permission, seat limit (entitlement) and email format; bulk paste allowed with caps.
3. Link lands on a page showing tenant name and inviter; if the person has an account they sign in, otherwise
   they sign up with the invited email; membership is created in the inviter's tenant; no new tenant is created.
4. Reminders for unaccepted invites (limited), revoke and resend actions, expiry shown.
5. Seat limit reached: show the plan message, not an error stack.
See `auth-identity` for token rules and `access-control` for role caps.

## Trial mechanics
| Decision | Options | Default |
|---|---|---|
| Length | 7, 14, 30 days, usage-based | 14 days |
| Card upfront | Yes (higher intent, lower volume) / No (more volume, lower conversion) | No card |
| Limits during trial | Full / limited features / limited usage | Full features, usage caps against abuse |
| At expiry | Read-only / downgrade to free / lock | Read-only with export and a clear upgrade path |
| Extension | Support grant, one per tenant | Allowed once, audited |
| Reminders | Day 1, mid-trial, 3 days before, day of, after | Via `notifications`, quiet hours respected |
Implementation: `trial_ends_at` on subscription; a scheduled job transitions state at expiry (idempotent, per
tenant time-zone display); entitlements recomputed on transition (`billing-subscriptions`); never compute trial days
on the client. Use fake time in tests.

## Abuse and fraud
Free trials attract abuse: rate limit signups per IP and device, block disposable email domains if the audience
allows, require email verification before sending invites or expensive actions, cap AI and storage during trial,
monitor repeat trials by the same payment fingerprint or domain. Do not punish legitimate users: allow appeal.

## Sample data
Created by a job tagged `is_sample=true` on rows (or a separate sample tenant copy); excluded from analytics,
billing meters and exports by default; a visible banner "This is sample data" with a "Remove sample data"
button that deletes only tagged rows; adding real data does not require deleting samples first; sample content
is generic, never real customer content.

## Lifecycle messages (via `notifications`; cap total frequency)
| Trigger | Message | Goal |
|---|---|---|
| Signup | Welcome with the single next step | Start activation |
| Verified but no first action in 24h | Helpful nudge, one link | Resume |
| Activation reached | Congratulation + suggest next (invite) | Expand |
| Invited, not accepted | Reminder to the invitee, notice to inviter | Complete invite |
| Trial: mid and 3 days before end | Value recap, usage summary, upgrade link | Convert |
| Trial expired | What is kept, how to reactivate | Convert/win-back |
| Dormant 14/30 days | Useful content, not guilt | Re-engage |
Every message has one primary action, honours preferences and legal rules, stops when the goal is reached.

## Abandoned and incomplete signups
Store partial signup state server-side with an expiry; send at most two reminders; delete personal data of
never-verified signups after N days (decide, document, `compliance-privacy`).

## Offboarding (part of the lifecycle)
Cancel flow asks why (optional), offers pause or downgrade, explains data retention and export, confirms by email;
deletion follows the tenant lifecycle in `tenancy-architect`.
