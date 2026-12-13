---
name: access-control
description: Design and implement authorization - roles, permissions, RBAC/ABAC, resource ownership and sharing, plan entitlements, custom roles, impersonation and policy checks per tenant. Use when adding roles, protecting endpoints or screens, or deciding who can do what.
---
# Access control

Authentication says who you are. This skill decides what you may do. Three separate questions, all
answered on the server, every time:
**Membership** (is the user in this tenant?), **Permission** (does the role allow this action on this
resource?), **Entitlement** (does the tenant's plan include it and is quota left?).

## Procedure
1. **Inventory actors and resources**: roles (owner, admin, member, viewer, billing, support), API
   clients, service accounts, internal staff. List resources and verbs (`project.create`, `invoice.read`).
2. **Write the permission matrix** (roles x actions x resources) in plain words; get it approved; store in
   `docs/05-security/permissions.md`. Template and a worked example: `references/models-and-matrix.md`.
3. **Choose the model** with the same reference: fixed RBAC by default; add ownership or attribute rules
   only for real needs; custom per-tenant roles only if the PRD requires them.
4. **One policy module**: endpoints call `can(actor, action, resource)`; no role-name `if`s elsewhere.
   Patterns for three stacks: `references/implementation.md`.
5. **Deny by default**: an endpoint without a policy call fails review and a lint/test check.
6. **UI mirrors, never decides**: the API returns what the user can do (capabilities); hidden buttons are
   convenience, not security. A control that cannot act is shown disabled with the reason.
7. **Entitlements** come from one source (see `billing-subscriptions`): plan + add-ons + overrides;
   check where usage happens.
8. **Safety rails**: last owner cannot be removed or demoted; users cannot grant more than they hold;
   sensitive actions need step-up auth; every permission or role change is audited.
9. **Support and impersonation**: separate audited path, scoped and time-boxed, banner shown; see `tenancy-architect`.
10. **Test**: table-driven matrix test plus escalation and cross-tenant cases (`references/implementation.md`).

## Questions for the user (with defaults)
- "Who can invite people and who can see billing?" Default: owner and admin invite; only owner and billing see billing.
- "Do customers need to create their own roles?" Default: no; ship 4 fixed roles, revisit on demand.
- "Can people share one item with just one colleague or guest?" Default: no; tenant-wide roles only.
- "Does our own team need to look inside customer accounts?" Default: yes, read-only, logged, time-boxed.

## Done when
- The matrix is approved and the code has one decision point; adding a role or action touches one place.
- Every endpoint (including exports, webhooks, jobs, realtime) is covered by a policy check or listed as public on purpose.
- Matrix test, escalation tests and cross-tenant tests pass; permission changes appear in the audit log.

## Load more
- `references/models-and-matrix.md`: RBAC vs ABAC vs relationship-based vs policy engines, matrix template, custom roles, entitlements vs permissions.
- `references/implementation.md`: policy module code (Node, Django, Laravel), list filtering, row-level backing, tests, review checklist.
- Related: `tenancy-architect`, `auth-identity`, `billing-subscriptions`, `admin-console`.
