# Implementation patterns (examples, adapt to the project's stack)

## 1. Two-tenant fixture (the default world)
Every integration suite starts with tenants A and B, each with an owner, an admin and a member.
Tests act as one of these and look at the other tenant's data.

### Example: TypeScript with a generic test runner
```ts
// test/world.ts - example
export async function makeWorld() {
  const a = await createTenant({ name: 'A' }), b = await createTenant({ name: 'B' });
  return {
    a: { tenant: a, owner: await createUser(a, 'owner'), member: await createUser(a, 'member') },
    b: { tenant: b, owner: await createUser(b, 'owner'), member: await createUser(b, 'member') },
  };
}
```

### Example: Python with pytest
```python
# conftest.py - example
@pytest.fixture
def world(db):
    a, b = make_tenant("A"), make_tenant("B")
    return SimpleNamespace(a=make_users(a), b=make_users(b), a_tenant=a, b_tenant=b)
```

### Example: Go (sketch)
Build the world in `TestMain` or per test with helper `newWorld(t)`; use `t.Cleanup` to remove rows by tenant id.

## 2. Cross-tenant negative test (generic shape)
```ts
// example: resource owned by A must be invisible to B
it('B cannot read, list, change or delete A project', async () => {
  const w = await makeWorld();
  const p = await api(w.a.owner).post('/projects', { name: 'secret' });
  const asB = api(w.b.owner);
  expect((await asB.get(`/projects/${p.id}`)).status).toBe(404);        // not 403: do not confirm existence
  expect((await asB.get('/projects')).body.items).toEqual([]);
  expect((await asB.patch(`/projects/${p.id}`, { name: 'x' })).status).toBe(404);
  expect((await asB.delete(`/projects/${p.id}`)).status).toBe(404);
  expect((await asB.get('/projects?tenant_id=' + w.a.tenant.id)).body.items).toEqual([]); // forged param
  expect((await asB.get('/projects/count')).body.count).toBe(0);         // counts leak too
});
```
Then check the database row of A is unchanged. Also test search, export, file download, webhooks and background jobs.

## 3. Permission matrix test
Define the matrix once as data (role x action -> allowed) and loop. When a role is added, the loop fails until the matrix is updated.
```python
# example
MATRIX = {("member","project.delete"): False, ("admin","project.delete"): True, ...}
@pytest.mark.parametrize("role,action,allowed", [(r,a,v) for (r,a),v in MATRIX.items()])
def test_matrix(world, role, action, allowed): ...
```

## 4. Prove the test can fail
After writing a tenant test, temporarily remove the scoping in the repository, see the test fail,
restore it. Record "seen failing" in the pull request. A test never seen failing proves nothing.

## 5. Fakes
- Email: in-memory outbox with `sent()` list; assert recipient and template, never send.
- Payments: a fake provider implementing the same interface; plus signed webhook fixtures for the handler.
- Time: inject a clock so trial expiry and renewals are testable without waiting.
- AI: a fake model returning canned structured output; test injection and tool authorisation separately.
- Randomness and ids: seed or inject for stable snapshots.

## 6. Database isolation per test
- Wrap each test in a transaction rolled back at the end (fast), unless the code under test uses its own transactions or background workers; then truncate by tenant id after each test.
- Parallel runs: unique tenant ids per test, or a database per worker.

## 7. Migrations in tests
Run the real migration chain from empty on CI nightly, and one test applying the latest migration to a database loaded with the previous release's schema (expand/contract check).

## 8. E2E skeleton (any browser runner)
1. Build the app as production does and start it on a free port with a test database.
2. Seed with the world fixture through an internal route disabled in production, or directly via the data layer.
3. Use role-based or test-id selectors, not CSS paths. Wait on conditions, never fixed sleeps.
4. Save trace or screenshot only on failure.

## 9. Contract test replay for webhooks (example)
Load a signed payload file, post to the handler twice (idempotency), then out of order, then with a tampered body (expect rejection), then with another account's id (expect ignore).

## 10. Commands to record in project.yml
`test:unit`, `test:integration`, `test:e2e`, `test:security`, `test:all`; each exits non-zero on failure and prints a summary line you can paste.
