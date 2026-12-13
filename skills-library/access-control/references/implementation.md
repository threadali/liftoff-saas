# Implementing access control (examples, not mandates)

## 1. A single policy module
Inputs: `actor` ({userId, tenantId, role, scopes}), `action` string, optional `resource`. Output: allow
or deny with a reason code (for logs, not users). Keep it pure so it can be unit-tested without a database.

```ts
// TypeScript, illustrative
const grants: Record<Role, string[]> = {
  owner: ['*'], admin: ['project.*', 'member.invite', 'apikey.manage', 'data.export'],
  member: ['project.list', 'project.create', 'project.update:own', 'project.delete:own'],
  viewer: ['project.list'], billing: ['billing.*'],
};
export function can(actor: Actor, action: string, res?: { tenantId: string; ownerId?: string }) {
  if (res && res.tenantId !== actor.tenantId) return false;      // membership first, always
  return grants[actor.role].some(g => matches(g, action, actor, res));
}
```
Wrap in a route guard: `app.delete('/projects/:id', authorize('project.delete', loadProject), handler)`.
The guard loads the resource through the tenant-scoped repository first, so a foreign id is "not found".

```python
# Python / Django, illustrative: DRF permission class delegating to the module
class Can(BasePermission):
    action = None
    def has_object_permission(self, request, view, obj):
        return can(request.actor, self.action, obj)
```
```php
// PHP / Laravel, illustrative: a Policy per model, registered once; controllers call $this->authorize()
public function delete(User $user, Project $project): bool {
    return $project->tenant_id === tenant()->id && ($user->can('project.delete') || $project->owner_id === $user->id);
}
```

## 2. Listing is where leaks happen
`can()` guards single items. For lists, build the filter from the same rules:
`scopeFor(actor, 'project.list')` returns the query constraint (tenant, plus "own only" or share joins).
Never fetch everything and filter in memory (leaks counts, slow, breaks pagination). Test that count,
pagination and search honour the same scope.

## 3. Database backing (second layer)
Tenant isolation lives in the data layer (see `tenancy-architect`). Permissions usually stay in the app,
but for the highest-risk tables add a policy or view for the role boundary (for example billing data only
through a billing-scoped repository). Defence in depth, not duplicated logic everywhere.

## 4. Capabilities for the UI
Endpoint `GET /me/capabilities?tenant=...` (tenant from the session) returns `{ "project.create": true,
"billing.manage": false, ... }` plus entitlement flags and limits. The UI disables controls with a reason
("Ask an owner to change this", "Your plan allows 3 projects"). The server still checks on every call.

## 5. Deny by default, and make it enforceable
- Route registration helper requires a policy or an explicit `public()` marker; CI test enumerates all
  routes and fails on an unmarked one.
- Background jobs and webhooks act as a named system actor with explicit scopes, not as "no actor".
- GraphQL: field-level checks or schema directives; do not rely on the resolver at the root only.
- Realtime: authorize on subscribe and on each message type.
- Exports and bulk actions check permission per item or per scope, not once.

## 6. Audit
Log `actor, tenant, action, resource id, decision, reason` for denies on sensitive actions and for every
grant change. Keep reasons out of user-facing messages (do not tell a prober which rule failed).

## 7. Impersonation and support
Separate permission `support.impersonate` held by internal staff only; requires a ticket reference,
time-boxed grant, read-only by default, banner in the UI, audit row with both identities, tenant
notified if required by contract. Never reuse the customer's session or add a bypass flag.

## 8. Tests
Table-driven matrix test: for each role x action, expected allow/deny, generated from the same data as
`docs/05-security/permissions.md` where possible.
```python
@pytest.mark.parametrize("role,action,allowed", MATRIX)
def test_matrix(role, action, allowed):
    assert can(actor(role), action, resource_of_same_tenant()) is allowed
```
Escalation and boundary cases:
- member promotes self to admin, admin promotes to owner, demoting the last owner -> all denied.
- member edits a colleague's item when the rule is "own only" -> denied.
- tenant A admin calls tenant B resource by id -> not found.
- role removed mid-session -> next request denied.
- API key with read scope calls a write route -> denied.
- plan limit reached -> entitlement error with `reason: plan_limit`, permission still intact.
- unmarked route test: every route has a policy or is declared public.

## 9. Review checklist
- [ ] New endpoint has a policy call and a matrix row.
- [ ] Resource loaded through the tenant-scoped path before the check.
- [ ] List queries use the shared scope builder.
- [ ] Errors do not reveal existence or the failing rule.
- [ ] Role and permission changes audited and effective immediately.
- [ ] UI capability endpoint updated; disabled controls show a reason.
