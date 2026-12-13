# Staff identity, roles, audit and tests

Read at steps 3, 4 and 9.

## Identity
- Separate staff user table (or an identity provider group) - never a boolean `is_admin` on the customer user.
- Sign-in via company SSO if available; otherwise password plus MFA (authenticator or hardware key). SMS only as a last resort.
- Short sessions (hours), re-authentication for dangerous actions, session revoked on offboarding same day.
- Allow lists: network or SSO device conditions where possible.
- Offboarding checklist: disable staff identity, revoke tokens, rotate shared secrets, review recent audit rows.

## Role matrix (example - tailor it)
| Action | viewer | support | billing | superadmin |
|---|---|---|---|---|
| Search tenants, view metadata | yes | yes | yes | yes |
| View tenant content | no | with impersonation | no | with impersonation |
| Start impersonation | no | yes (read-only) | no | yes |
| Write actions while impersonating | no | with extra approval | no | yes, logged |
| Extend trial, grant credit | no | limited cap | yes | yes |
| Change plan or refund | no | no | yes | yes |
| Suspend or restore tenant | no | no | no | yes |
| Delete tenant data | no | no | no | yes + second approver |
| Manage staff roles | no | no | no | yes |
Record the final matrix in `docs/05-security/permissions.md`; enforce on the server per request.

## Audit log shape
| Field | Notes |
|---|---|
| id, occurred_at (UTC) | Append-only |
| actor_type, actor_id | staff, system, tenant user |
| on_behalf_of | set during impersonation |
| tenant_id | the tenant touched (nullable only for platform actions) |
| action | verb-noun, e.g. `tenant.suspend`, `entitlement.override` |
| target_type, target_id | resource affected |
| reason | free text required for staff cross-tenant actions |
| before / after | changed fields only, secrets and personal data masked |
| request_id, ip, user_agent | for correlation |
Rules: no update or delete on audit rows (write-only role, or hash chain, or ship to write-once storage); retention period recorded; tenants may read their own rows; staff actions on a tenant are included.
Example write helper (pseudocode, any language): `audit(actor, tenant, action, target, reason, before, after)` called inside the same transaction as the change so neither happens alone.

## Test checklist
Negative and cross-tenant:
- [ ] Customer session token cannot call any admin route or admin API (403/404 and no data in the error).
- [ ] Staff session cannot be used as a customer session and vice versa.
- [ ] Tenant A admin cannot see audit rows of tenant B; counts and ids are not leaked.
- [ ] Staff with viewer role cannot start impersonation or call write endpoints.
- [ ] Staff without MFA enrolled cannot reach any page.
- [ ] A cross-tenant read without a reason is rejected.
- [ ] Audit row exists for every staff cross-tenant read and write (assert in tests).
- [ ] Audit rows cannot be updated or deleted by the app role.
- [ ] Revoked staff account loses access immediately (session invalidation test).
- [ ] Search endpoint paginates and rate-limits; a script cannot enumerate all tenants quickly.
Positive:
- [ ] Support finds a tenant by owner email and sees the correct plan and usage.
- [ ] Override appears in entitlement checks and expires on time.

## Operational monitoring
Alert on: staff sign-in from new country, many tenant views in a short time, impersonation longer than limit, failed MFA bursts, role changes. Route to the owner, include link to the audit rows.

## Pitfalls
- Audit written after the action in a separate step; failures leave unaudited changes.
- Logging full request bodies in audit (secrets, personal data).
- Reason field accepting a single character; require meaningful text or a ticket id.
- Shared "support@" accounts.
- Staff permissions broader than the job because the matrix was never written.
- Forgetting service accounts and scripts: they need identity, scopes and audit too.
