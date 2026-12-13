# Authorization models and the permission matrix

## Model comparison
| Model | One-line idea | Good for | Cost / risk |
|---|---|---|---|
| RBAC (role-based) | User has a role; role has permissions | Most SaaS at launch | Role explosion when exceptions pile up |
| RBAC + ownership | Plus "own items" rule (creator can edit) | Docs, tickets, projects | A few extra predicates in the policy |
| ABAC (attribute-based) | Rules over user, resource, context attributes (department, region, time) | Regulated or enterprise rules | Hard to reason about and test without discipline |
| Relationship-based (ReBAC) | Access flows through relationships (member of folder, viewer of doc) | Sharing, nested workspaces, Google-Docs-style | Needs a graph or tuple store and careful caching |
| ACL per resource | Explicit list on each item | Few high-value resources | Management UI burden, slow listing |
| External policy engine | Policies as code, evaluated by a service or library | Many services, audit demands | Another moving part; verify the product live before choosing |
Default: **fixed RBAC + ownership**. Move up only when a concrete requirement forces it, and say which.

## Custom roles per tenant
Only if customers demand it. Shape: `role(tenant_id, name)`, `role_permission(role_id, permission)` with
permissions chosen from a fixed catalog the product ships. Rules: customers cannot invent permissions;
built-in roles are read-only; changing a role is audited and takes effect immediately; cache
invalidation on change; the catalog is versioned so a new permission defaults to "off" for custom roles.

## Permission names
`resource.action` (`invoice.read`, `member.invite`, `apikey.rotate`). Verbs are few and consistent:
`read, list, create, update, delete, export, manage`. Avoid role names in code (`isAdmin`); ask for the
permission instead.

## Permission matrix template (put in `docs/05-security/permissions.md`)
| Action | Owner | Admin | Member | Viewer | Billing | Support (internal) |
|---|---|---|---|---|---|---|
| project.list | yes | yes | yes | yes | no | read-only, logged |
| project.create | yes | yes | yes | no | no | no |
| project.update | yes | yes | own only | no | no | no |
| project.delete | yes | yes | own only | no | no | no |
| member.invite | yes | yes | no | no | no | no |
| member.role.change | yes | yes (not owner) | no | no | no | no |
| billing.read | yes | no | no | no | yes | read-only |
| billing.manage | yes | no | no | no | yes | no |
| apikey.manage | yes | yes | no | no | no | no |
| data.export | yes | yes | no | no | no | no |
| tenant.delete | yes | no | no | no | no | no |
Fill every cell with yes, no or a condition ("own only", "same department"). Blank cells are bugs.

## Permission vs entitlement (keep them apart)
- Permission: "may this person do this kind of thing?" Depends on role and resource.
- Entitlement: "is this feature or quantity included in the tenant's plan, and how much is used?"
- Both must pass. Return different errors: permission failure -> 403 (or 404 to hide); entitlement
  failure -> 402 or 403 with a machine-readable `reason: plan_limit` so the UI can offer an upgrade.
- Entitlements are data (plan, add-on, override) read through one function, never plan-name checks.

## Ownership and sharing
Fields: `owner_id`, optional `visibility` (`private | tenant | shared`). For per-item sharing add a
`share(resource, grantee, level)` table and make the list query join it. Guests (external people) are
members with a restricted role and an expiry; keep them out of tenant-wide listings.

## Escalation rules to write down
1. A user cannot assign a role higher than their own.
2. Only owners create owners; ownership transfer needs confirmation from the current owner.
3. The last owner cannot leave or be demoted.
4. Removing a member revokes sessions, API keys and pending invites they created (policy-dependent).
5. Role changes apply on the next request, not at next login.
6. Service accounts get only scopes they were created with.

## Plain-words summary for the owner
"We write one table saying who may do what. The server checks that table on every action. The screen
only hides buttons to be polite. A second, separate check asks whether the customer's plan includes the
feature. Both checks must pass."

## Common mistakes
- Checking the role in the front end only.
- Using "admin" as a catch-all and then special-casing it in twenty files.
- Treating a plan upgrade as a permission change (it is an entitlement change).
- Letting API keys inherit the full role of the person who created them.
- Forgetting non-HTTP doors: exports, scheduled reports, webhooks, realtime, file downloads, admin scripts.
- Role names in the database that do not match the matrix document: the document is the contract, update both in the same commit.

## Versioning the permission set
Keep `permissions.md` and the grants table in one commit. Adding a permission: default it to "off" for
every role except owner, then grant deliberately. Removing one: deprecate, then remove after a release.
Record meaningful changes (a role gaining export, for example) in the changelog because customers rely on them.
