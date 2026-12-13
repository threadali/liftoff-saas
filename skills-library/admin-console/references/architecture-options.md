# Admin console architecture options

Read at step 2. Stack-agnostic; snippets are labelled examples.

## Placement, side by side
| Option | Isolation from customer app | Effort | Risk | Choose when |
|---|---|---|---|---|
| A. Separate app and deploy, own domain, own login | Strongest; a bug in the customer app cannot expose it | Higher | Duplicate code for shared models | Staff can see customer content; compliance questions expected |
| B. Route group inside the same app, own session cookie, own auth middleware | Good if middleware is correct | Medium | A shared-session or routing bug exposes it | Small team, metadata-mostly views |
| C. Vendor back-office or generated admin tool | Depends on vendor | Lowest | Broad database credentials held by tool; weak per-action audit | Prototype or internal-only stage |
| D. Scripts and runbooks only | N/A | Lowest | Unaudited ad hoc changes | Before first paying customers |
Default: B behind an IP allowlist or SSO, with a plan to move to A if staff grow or content is visible.
Verify vendor claims live, as of 2026-12-13, before relying on them.

## Data access for the console
| Approach | Notes |
|---|---|
| Same database, admin role with explicit grants | Simple; the admin role must not bypass audit; prefer a service function that logs |
| Read replica for admin reads | Protects production load; shows slightly stale data |
| Separate admin schema for staff data (staff users, audit, notes) | Keeps staff identity out of tenant tables |
Never reuse the customer application's database role for admin actions. Give the console its own credentials with only needed grants.

## First screens (in order)
1. Tenant search (by name, domain, owner email) - results show id, plan, status, created.
2. Tenant summary - plan, usage vs limits, member count, last activity, open errors.
3. Audit viewer - filter by tenant, actor, action, date; export.
4. Entitlement overrides - list with expiry and reason.
5. Impersonation start/stop.
6. Feature flag overrides per tenant (see `feature-flags`).
7. Health - queue age, failed jobs, webhook failures, per tenant.
Add later: billing sync view, bulk actions, announcements, abuse queue.

## Design rules
- Speed over polish but reuse the design system.
- A visible environment banner (production in red) and a staff identity badge on every page.
- Destructive buttons separate from routine ones, never the default focus.
- Every list paginates server-side and never loads all tenants.
- Search results show minimum personal data; reveal on click, logged.

## Example snippets (illustrative)
Example A (Express-style routes): mount `/admin` with its own session middleware and an `requireStaff(role)` guard before any handler.
Example B (Django-style): a separate URL namespace and an auth backend that only accepts staff users with MFA, never the customer user model.
Example C (Rails-style): a namespaced controller base class enforcing staff auth, with a `with_tenant_access(tenant, reason)` helper that writes the audit row then yields.
All three share one idea: the only way to touch tenant data is a helper that records who, which tenant and why.

## Build vs buy checklist
- [ ] Does the tool store its own copy of customer data? Where, and how deleted?
- [ ] Can it enforce MFA and SSO for staff?
- [ ] Does it write per-action audit with actor, tenant, reason?
- [ ] Can it limit fields shown (mask personal data)?
- [ ] Exit plan if the vendor changes terms (date and source this list).

## Pitfalls
- Admin routes protected only by hiding the link.
- Staff sharing one account.
- Admin API reachable with a customer token because of a shared auth middleware.
- Debug endpoints left on in production.
- Console queries without limits, slowing production.
- Adding a "bypass tenant scope" flag on the normal repository: use a separate, audited admin repository.

## Checklist
- [ ] Placement option chosen and recorded as an ADR.
- [ ] Console credentials separate from the customer app credentials.
- [ ] First-screens list agreed with staff.
- [ ] Environment banner and staff badge present.
