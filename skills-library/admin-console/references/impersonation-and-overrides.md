# Impersonation, overrides and dangerous actions

Read at steps 6-8.

## Impersonation design
Goal: see what the customer sees, without becoming them.
1. Staff requests access with a reason (ticket id or text) and a duration (default 30 min, max 4 h).
2. Server issues a separate impersonation session bound to staff id, tenant id, user id, expiry, mode.
3. Mode read-only by default; write mode requires extra approval or superadmin and logs every write.
4. Banner on every page ("Viewing as <user>, read-only, ends 14:30, End session").
5. Blocked while impersonating: changing password, email, MFA, payment details, deleting the tenant, viewing secrets or API keys, sending messages to customers' customers.
6. Every request carries both ids (actor staff, on_behalf_of user) into logs and audit.
7. Tenant-visible entry in the audit log ("Support viewed your account on <date> for: <reason>").
Alternatives side by side:
| Approach | Pros | Cons |
|---|---|---|
| Impersonation session | Faithful view | Highest risk; needs the guards above |
| "Support view" screens that mirror data | No customer session ever created | More build; may miss states |
| Screen-share with customer | Zero data access | Slow; needs customer present |
| Customer grants temporary access role | Customer in control | Customer must act |
Default: support-view screens for common tasks, impersonation only for hard cases.

## Entitlement overrides
- Overrides modify a record in the entitlement source (see `.claude/rules/billing.md`), never a scattered `if tenant == X`.
- Fields: tenant, entitlement or limit, old value, new value, reason, created_by, expires_at (required), reverted_at.
- Expiry job reverts automatically and writes an audit row; dashboards list active overrides and flag ones near expiry.
- Caps per role (support can add up to N days or X credits; more needs billing).
- Money is integer minor units plus currency code. Do not edit provider subscription state by hand without reconciling afterwards.

## Dangerous actions
| Action | Guard |
|---|---|
| Suspend tenant | Confirm with typed tenant name; reason; notification template |
| Delete tenant or user data | Second approver or 24-72 h delay with undo; export offered first; propagate to files, indexes, caches (see `compliance-privacy`) |
| Data export | Reason, logged, link expires, encrypted at rest |
| Bulk operations | Dry-run preview with counts, cap per run, tenant list shown |
| Role changes for staff | Superadmin only, alert sent |
| Impersonate a tenant admin | Higher approval level |

## Feature flag control
Staff can view evaluated flags per tenant and set a per-tenant override with reason and expiry; changes go through the flag service and audit. Never let the console flip a global flag without a second confirmation.

## Example snippets (illustrative)
Impersonation token claims (any stack): `{ "sub": staff_id, "tenant": T, "as": user_id, "mode": "read", "exp": ..., "reason_id": ... }` signed server-side; the customer app treats `mode=read` as blocking every non-GET method and blocked paths above.
Override table (SQL-ish): `entitlement_overrides(id, tenant_id, key, value, reason, created_by, expires_at, reverted_at)` with a unique partial index on active overrides per tenant and key.

## Test checklist
- [ ] Read-only impersonation cannot POST/PUT/DELETE; attempt returns a clear error and is logged.
- [ ] Impersonation ends exactly at expiry; token cannot be refreshed past maximum.
- [ ] Blocked actions (password change, key view) refused during impersonation.
- [ ] Impersonating tenant A never exposes tenant B data via links, search, exports or cached pages.
- [ ] Override applies immediately, expires on time, and reverting restores original limits.
- [ ] Delete flow requires second approver; cancelling within delay restores everything.
- [ ] Customer-visible audit shows the staff session.

## Pitfalls
- Impersonation using a normal customer session cookie (staff action then looks like customer action).
- No expiry on overrides: "temporary" becomes permanent and revenue leaks.
- Caches keyed without tenant id returning wrong data during staff sessions.
- Audit missing the on_behalf_of field, making investigations impossible.
- Support able to change the customer's email, then reset the password.
- Letting the console become the product's only way to fix things: fix root causes in the app.
