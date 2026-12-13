# Tenant lifecycle and the test suite

## Lifecycle states
`trial -> active -> past_due -> suspended -> pending_deletion -> deleted`
Store the state on the tenant; every request checks it in the same place as membership. State rules
should be data (a table or config), not scattered ifs. See `billing-subscriptions` for the payment side.

| Event | What must happen |
|---|---|
| Create | One transaction: tenant, owner membership, default settings, plan or trial. Idempotent on retry (unique key on a client-supplied request id). |
| Invite / join | Invitation tied to tenant and email; accepting creates membership, never a new tenant. |
| Suspend | Block writes (and optionally reads), keep data, allow owner to export and to fix billing. Stop jobs, webhooks and emails for the tenant. |
| Export | Job builds a package from the scoped path; expiring signed link; audit row; includes files. |
| Delete | Grace period (for example 30 days, a product decision), then purge rows, files, search entries, cache, backups on their rotation; write a deletion receipt. Coordinate with `compliance-privacy`. |
| Ownership transfer | Needs the current owner's confirmation; last owner cannot leave or be demoted. |
| Move pooled to silo | Freeze writes briefly, copy by tenant key, verify counts and checksums, flip the routing row, keep the old rows until verified, then purge. |

## Membership model
`user (global) 1-n membership (user_id, tenant_id, role, status) n-1 tenant`.
Rules: unique (user_id, tenant_id); invitations expire; removing a member revokes sessions and API
keys they created for that tenant; the "active tenant" is stored in the session but re-verified on use.

## Test checklist (every tenant-owned endpoint and query gets these)
Create two tenants A and B with one user each, plus one user who belongs to both.
1. **Read by id**: A's user requests B's record id -> 404, same body as a missing id.
2. **List**: A's list contains none of B's rows, including with filters, sorting and pagination.
3. **Update and delete**: A's user cannot change or remove B's record; B's data is unchanged afterwards.
4. **Create with foreign reference**: A creates a child pointing at B's parent id -> rejected.
5. **Mass assignment**: send `tenant_id` of B in the body or query: ignored or rejected, record lands in A.
6. **Header / path forging**: wrong tenant slug or header with A's session -> 404.
7. **Counts and inference**: totals, autocomplete, "does this email exist", error messages and timing do
   not reveal B's data.
8. **Search and export**: results and generated files contain only A's data.
9. **Jobs**: a job enqueued for A, run by a worker previously serving B, touches only A's data (run two
   in a row in one process to catch leaked context).
10. **Cache**: warm the cache as A, request as B -> no A data.
11. **Files**: B's file key with A's session -> denied; signed link for A expires and cannot be edited to B's key.
12. **Realtime**: A cannot subscribe to B's channel.
13. **Missing context**: code path with no tenant context raises, it does not return everything.
14. **Switching tenant** for the dual-member: data changes with the active tenant, and a revoked
    membership stops access on the next request.
15. **Suspended tenant**: reads/writes behave as designed; jobs stop.
Put these in a shared test helper so a new endpoint adds one line to a table-driven test.

## Review checklist for a pull request
- Any new table: has the tenant key, composite unique keys, policy or scoped repository, index order?
- Any raw SQL, `unscoped`, `withoutGlobalScopes`, `.all()` or admin client: justified and audited?
- Any new cache, queue, file path, search index, metric: carries the tenant key?
- Any new webhook or job: carries tenant id and re-establishes context?
- Error responses: no hints about other tenants.

## Pitfalls seen often
- Connection pool leaks the previous request's `set_config` (use transaction-local settings).
- Migrations run as the owner role and tests run as the owner role, so RLS is never exercised. Run the
  isolation tests with the real runtime role.
- Background jobs share a global "current tenant" variable that survives between jobs.
- Soft-deleted tenants still receive scheduled emails or billing retries.
- Support tooling with a "view as any tenant" toggle that is unlogged.
- Admin dashboards counting rows with an unscoped query and exposing per-tenant sizes to tenants.

## Example: table-driven isolation test (TypeScript, illustrative)
```ts
const cases = [
  { name: 'get project', call: (c, id) => c.get(`/projects/${id}`) },
  { name: 'update project', call: (c, id) => c.patch(`/projects/${id}`, { name: 'x' }) },
  { name: 'delete project', call: (c, id) => c.delete(`/projects/${id}`) },
  { name: 'export project', call: (c, id) => c.post(`/projects/${id}/export`) },
];
for (const t of cases) it(`tenant A cannot ${t.name} of tenant B`, async () => {
  const { clientA, projectOfB } = await seedTwoTenants();
  const res = await t.call(clientA, projectOfB.id);
  expect(res.status).toBe(404);
  expect(await rowStillExistsUnchanged(projectOfB)).toBe(true);
});
```
Python: the same shape with `pytest.mark.parametrize`; PHP: a Pest dataset. Add a rule to the PR
template: "new endpoint = new row in the isolation table".

## What to monitor in production
- Count of requests that reached the data layer with no tenant context (should be zero; alert on any).
- Count of policy violations raised by the database.
- Per-tenant request, job and storage volume, to spot noisy neighbours and plan limits.
- Audit log of every cross-tenant support access.
