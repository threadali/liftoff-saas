---
name: admin-console
description: Build the internal back office safely - staff identity and roles, tenant lookup, support impersonation with audit, plan and limit overrides, feature flag control, usage and health views, dangerous-action guards. Use when support or operations need tooling, or before giving staff any cross-tenant access.
---
# Admin console

The admin area is the one place that legitimately crosses tenants, so it is the biggest isolation
risk. Treat it as a separate product with its own identity, its own audit trail and no bypass flags.

## Procedure
1. **List staff jobs** - ask who uses it and the top five tasks (find a tenant, see why something
   failed, extend a trial, reset access, suspend abuse). Build only those first.
2. **Placement** - decide with `references/architecture-options.md`: separate app, separate route
   group with its own auth, or a vendor tool. Default: separate route group, separate session cookie
   and domain, deployed behind an IP allowlist or SSO.
3. **Staff identity and roles** - staff accounts are not tenant users. MFA required. Roles:
   viewer, support, billing, superadmin; map permissions in `docs/05-security/permissions.md`.
   Details in `references/staff-access-and-audit.md`.
4. **Cross-tenant access path** - every staff read of tenant data goes through one audited
   function that takes a tenant id and a reason, never a "skip scope" flag on normal queries.
5. **Tenant view** - profile, plan, usage, members, recent errors, audit log, integrations.
   Show counts and metadata first; show content only when needed and logged.
6. **Impersonation** - explicit reason, time box, visible banner, read-only by default, staff id in
   every action log, optional tenant notification. See `references/impersonation-and-overrides.md`.
7. **Overrides** - limits, trial extensions, credits go through the entitlement source, logged,
   reversible, with an expiry.
8. **Dangerous actions** - suspend, delete, export, plan change need confirmation, a typed phrase,
   and for deletion a second person or delay. No raw database console in production.
9. **Tests** - run the checklist in `references/staff-access-and-audit.md` including negative tests.

## Questions to ask the user (max 3 if you must stop)
- How many staff and what do they do daily? (changes roles; default: one superadmin plus support)
- May staff see customer content, or only metadata? (changes impersonation; default: metadata, content by reasoned impersonation)
- Do customers need to be told when staff access their account? (default: yes, in the audit log they can read)

## Done when
- Staff cannot sign in with a tenant account and vice versa; MFA enforced.
- Every cross-tenant read and write appears in an immutable audit log with staff id, tenant id, reason.
- Impersonation is time-boxed, bannered, read-only by default, and revoked at expiry.
- Overrides expire and reverse cleanly; dangerous actions are guarded.
- Cross-tenant negative tests pass: a tenant user cannot reach any admin route or admin API.

## Load more
- `references/architecture-options.md` - placement choices, build vs buy, screens to build first.
- `references/staff-access-and-audit.md` - identity, roles, audit log shape, test checklist.
- `references/impersonation-and-overrides.md` - impersonation design, entitlement overrides, dangerous-action guards, pitfalls.

Related skills: `access-control`, `feature-flags`, `observability` (audit logs), `compliance-privacy`.
