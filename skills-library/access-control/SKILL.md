---
name: access-control
description: Design and implement authorization - roles, permissions, RBAC/ABAC, resource ownership, plan entitlements and policy checks per tenant. Use when adding roles, protecting endpoints, or deciding who can do what.
---
# Access control

1. Write a permission matrix: roles × actions × resources (incl. tenant owner, admin, member,
   viewer, billing, internal support). Get it approved; store in `docs/05-security/permissions.md`.
2. Separate three questions and check all on the server:
   - **Membership** — is the user in this tenant?
   - **Permission** — does their role allow this action on this resource? (RBAC; add attribute
     rules (ABAC) only for real needs like ownership or department).
   - **Entitlement** — does the tenant's plan include it / is the quota left?
3. One policy module; endpoints call `can(actor, action, resource)`. No scattered role-name ifs.
4. Deny by default. New endpoint without a policy check fails review.
5. Custom roles per tenant only if the PRD needs them; version the permission set.
6. Tests: a table-driven test of the matrix, plus cross-tenant and privilege-escalation cases
   (member promoting self, editing another's resource, calling admin APIs directly).
