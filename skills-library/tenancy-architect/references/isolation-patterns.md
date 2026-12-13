# Isolation patterns (examples, not mandates)

Defence in depth: **resolve once, scope in the data layer, check again in the app, test the negative.**

## 1. Resolve the tenant once
Request middleware: verify the session or token, load the membership for the requested tenant, put
`{tenantId, userId, role}` in request-scoped context. Everything downstream reads that context. If
membership is missing, return 404 (not 403) for tenant-owned resources so existence is not revealed.

TypeScript / Node (illustrative, using an async-local context):
```ts
// middleware: tenant comes from the verified session, the URL is only a hint
const session = await verifySession(req);
const hint = req.params.tenantSlug ?? session.activeTenantId;
const m = await db.membership.findFirst({ where: { userId: session.userId, tenantId: hint } });
if (!m) return res.status(404).end();
tenantContext.run({ tenantId: m.tenantId, userId: m.userId, role: m.role }, next);
```

## 2. Enforce in the data layer

### Postgres row-level security (works with any app language)
```sql
ALTER TABLE project ENABLE ROW LEVEL SECURITY;
ALTER TABLE project FORCE ROW LEVEL SECURITY;      -- applies to the table owner too
CREATE POLICY tenant_isolation ON project
  USING (tenant_id = current_setting('app.tenant_id')::uuid)
  WITH CHECK (tenant_id = current_setting('app.tenant_id')::uuid);
```
Per request, inside the transaction: `SELECT set_config('app.tenant_id', $1, true);` (the `true`
makes it transaction-local, which is essential with connection pools). The application must connect
as a role that is not a superuser and does not have the bypass attribute, otherwise policies are ignored.
Check the migration role and the runtime role are different. Missing setting should error, not return all rows.

### Python / Django (example)
```python
class TenantQuerySet(models.QuerySet):
    def for_tenant(self, tenant_id): return self.filter(tenant_id=tenant_id)

class TenantManager(models.Manager):
    def get_queryset(self):
        tid = current_tenant_id()          # raises if no tenant context is set: fail closed
        return TenantQuerySet(self.model, using=self._db).filter(tenant_id=tid)
```
Keep one explicit `unscoped` manager for migrations and audited admin code only, named loudly.
FastAPI: a dependency that returns a repository already bound to the tenant; handlers never receive a raw session.

### PHP / Laravel (example)
```php
trait BelongsToTenant {
  protected static function bootBelongsToTenant() {
    static::addGlobalScope('tenant', fn($q) => $q->where('tenant_id', app('tenant')->id()));
    static::creating(fn($m) => $m->tenant_id = app('tenant')->id());
  }
}
```
Global scopes are bypassed by `withoutGlobalScopes()`, raw queries and query-builder joins: grep for
those in review, and still add database RLS or composite foreign keys as the second layer.

## 3. Composite keys and constraints
- Unique per tenant: `UNIQUE (tenant_id, slug)`, `UNIQUE (tenant_id, invoice_number)`.
- Child tables repeat the tenant key and reference with a composite foreign key
  `FOREIGN KEY (tenant_id, project_id) REFERENCES project (tenant_id, id)`: a child can then never point
  at another tenant's parent, even through a bug.
- Index with the tenant key first: `(tenant_id, created_at)`.

## 4. Everything else carries the key
| Surface | Rule |
|---|---|
| Cache | key `t:{tenantId}:...`; never cache before the tenant is resolved |
| Search index | tenant filter mandatory, or one index per tenant; filter built server-side |
| File storage | `<env>/<tenantId>/...`; authorization before issuing a signed link |
| Queues / jobs | payload holds tenant id; worker re-establishes context (see `background-jobs`) |
| Rate limits and quotas | bucket per tenant (and per user) |
| Logs, metrics, traces | tenant id as a label (mind cardinality: log it, aggregate carefully) |
| Realtime channels | channel name derives from the verified tenant, subscription authorized server-side |
| Exports and reports | built through the same scoped path, never by a raw dump query |
| Third-party tools (analytics, support chat) | send tenant id as a group, not other tenants' data |

## 5. Cross-tenant access (support, admin, analytics)
- Separate code path and credentials, off by default, time-boxed grant, reason required, audit row
  with who/when/which tenant, visible to the tenant if contracts require it.
- Impersonation shows a banner and is read-only unless explicitly escalated; actions are logged as
  "support user acting as ...", never silently as the customer.
- Cross-tenant analytics reads from a copy (warehouse or read replica) with no write path.

## 6. Silo and schema models
Resolve tenant -> pick connection or `search_path` inside the same context object. Pin the
connection per request; reset `search_path` on release. Never build the schema name from user input; look it
up in the control table.
