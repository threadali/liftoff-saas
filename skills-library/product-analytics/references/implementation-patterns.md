# Implementation patterns (examples, adapt to the real stack)

All snippets are illustrative, not a required library. The pattern: one `track()` wrapper,
server-side context, validation against the plan, durable delivery.

## Pattern 1: wrapper with a schema check (TypeScript example)
```ts
// analytics/track.ts - example
type Ctx = { tenantId: string; userId: string | null; actor: 'user' | 'staff' | 'system'; plan: string };
const PLAN: Record<string, string[]> = {            // generated from tracking-plan.md
  project_created: ['template_used'],
  invoice_paid: ['amount_minor', 'currency'],
};
export async function track(ctx: Ctx, name: string, props: Record<string, unknown>) {
  const required = PLAN[name];
  if (!required) throw new Error(`unknown event ${name}`);
  for (const k of required) if (!(k in props)) throw new Error(`${name} missing ${k}`);
  await db.insert('analytics_events', {
    event_id: crypto.randomUUID(), name, occurred_at: new Date(),
    tenant_id: ctx.tenantId, user_id: ctx.userId, actor_type: ctx.actor, plan: ctx.plan, props,
  });
}
```
Call it after the transaction commits, or write it inside the same transaction (outbox, below).

## Pattern 2: Python / Django-style example
```python
# analytics/track.py - example
def track(ctx, name, **props):
    spec = EVENTS[name]                       # loaded from the plan
    missing = set(spec.required) - props.keys()
    if missing: raise ValueError(f"{name} missing {missing}")
    AnalyticsEvent.objects.create(
        name=name, tenant_id=ctx.tenant_id, user_id=ctx.user_id,
        actor_type=ctx.actor, plan=ctx.plan, props=props)
```
In views, take `ctx` from the request set by authentication middleware, not from POST data.

## Pattern 3: Go or other typed backend (sketch)
Define a struct per event so a missing property is a compile error; a `Track(ctx, ev Event)` function reads tenant and user from `context.Context` populated by auth middleware.

## Table shape (any SQL store)
```sql
-- example
CREATE TABLE analytics_events (
  event_id uuid PRIMARY KEY, name text NOT NULL, occurred_at timestamptz NOT NULL,
  tenant_id uuid NOT NULL, user_id uuid, actor_type text NOT NULL, plan text, props jsonb NOT NULL
);
CREATE INDEX ON analytics_events (tenant_id, name, occurred_at);
CREATE INDEX ON analytics_events (name, occurred_at);
```
Partition by month when it passes a few tens of millions of rows (measure first). Staff reporting
reads across tenants through a separate, audited role; tenant-facing usage views are filtered by `tenant_id` at the data layer.

## Outbox for reliable delivery
1. In the same transaction as the business change, insert a row into `event_outbox`.
2. A worker reads unsent rows, sends to the service or warehouse, marks sent.
3. Dedupe on `event_id` at the destination. This gives at-least-once delivery without losing events on crashes.

## Client capture
- A thin `trackClient(name, props)` posts to your own endpoint (`/api/t`), which re-derives tenant and user from the session and validates against the plan. Do not put a vendor key with write power in client code unless the vendor designs it as public (check its docs).
- Respect consent: the function is a no-op until consent state allows it.
- Never send from client: payment results, role changes, anything someone could fake for gain.

## Deletion and export
- Keep a `deleted_subjects` job: on a deletion request, remove or anonymise rows by `user_id` in your tables and call the vendor's deletion API. Log completion.
- Tenant export includes that tenant's events if the contract promises it.

## Tenant-facing usage views
Queries always include `WHERE tenant_id = :ctx_tenant`. Prefer a database view or row-level policy bound to the session so a forgotten filter cannot leak. Cache keys include the tenant id.

## Example queries (SQL, adapt names)
```sql
-- weekly active tenants (core action = task_completed)
SELECT date_trunc('week', occurred_at) AS week, count(DISTINCT tenant_id) AS active_tenants
FROM analytics_events
WHERE name = 'task_completed' AND actor_type = 'user'
GROUP BY 1 ORDER BY 1;

-- activation within 7 days of signup
SELECT count(*) FILTER (WHERE a.first_at <= s.first_at + interval '7 days')::float / count(*)
FROM (SELECT tenant_id, min(occurred_at) first_at FROM analytics_events WHERE name='account_created' GROUP BY 1) s
LEFT JOIN (SELECT tenant_id, min(occurred_at) first_at FROM analytics_events WHERE name='task_completed' GROUP BY 1) a USING (tenant_id);
```

## Keeping the plan and the code in sync
- Store the plan as a machine-readable file (JSON or YAML) next to the markdown table, or generate the table from it. The wrapper loads that file.
- A CI check greps for `track(` and compares event names to the plan; a mismatch fails the build.
- Plan changes go through the same review as schema changes.

## Environments
- Development and staging write to a separate table or project; never mix them with production numbers.
- Seed tenants carry `is_test = true` and are excluded in every dashboard query.
