# Modeling patterns (examples, not mandates)

## Keys and ids
- Primary keys: UUIDv4/v7 or ULID for exposed ids (not guessable, mergeable across tenants);
  sequential integers stay internal. Time-ordered ids index better than random ones.
- Tenant-owned table: `tenant_id NOT NULL` + FK to `tenant`; index `(tenant_id, ...)` first.
- Natural keys are unique per tenant: `UNIQUE (tenant_id, slug)`.
- Composite FK so children cannot cross tenants: `FOREIGN KEY (tenant_id, project_id) REFERENCES project (tenant_id, id)`.

## Standard columns
`id, tenant_id, created_at, updated_at, created_by, updated_by, version (for optimistic locking),
deleted_at (only if soft delete is decided)`. Timestamps are stored in UTC with time zone type; user
time zone is a display setting; recurring events keep the local zone name.

```sql
CREATE TABLE project (
  id uuid PRIMARY KEY, tenant_id uuid NOT NULL REFERENCES tenant(id),
  name text NOT NULL CHECK (length(name) BETWEEN 1 AND 200),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','archived')),
  created_by uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(), version int NOT NULL DEFAULT 1,
  deleted_at timestamptz, UNIQUE (tenant_id, id)
);
CREATE INDEX project_tenant_created ON project (tenant_id, created_at DESC) WHERE deleted_at IS NULL;
```
```python
# Django, illustrative base model
class TenantOwned(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    tenant = models.ForeignKey("tenants.Tenant", on_delete=models.PROTECT)
    created_at = models.DateTimeField(auto_now_add=True); updated_at = models.DateTimeField(auto_now=True)
    class Meta: abstract = True
```
```php
// Laravel migration, illustrative
Schema::create('projects', function (Blueprint $t) {
    $t->uuid('id')->primary(); $t->foreignUuid('tenant_id')->constrained();
    $t->string('name', 200); $t->string('status')->default('active');
    $t->timestamps(); $t->softDeletes(); $t->unique(['tenant_id', 'id']);
});
```

## Money, time, text
- Money: integer minor units + ISO currency code, in two columns; never floats or decimals without a rule.
- Percentages and rates: decimal with documented scale.
- Names and addresses: no assumptions (single name field, free-form address plus country code).
- Email: lower-case compare, unique per scope as needed. Phone: E.164 string.
- Text size limits enforced in the database and at the boundary.

## Enums and statuses
Use `text` with a CHECK or a lookup table, documented in `database/dictionaries/` (if scaffolded). Store
state transitions in a history table for entities where "when did it change" matters. Never reuse or
re-purpose a value; add new ones.

## JSON columns
Good for: user-defined custom fields, third-party payload copies, settings. Bad for: anything you
filter, join or enforce rules on. Rule: if you query it twice, promote it to a column. Validate shape
with a schema at the boundary and keep a `schema_version`.

## Soft delete vs hard delete
| Choice | Use when | Cost |
|---|---|---|
| Hard delete | Data has no recovery or audit need | No undo |
| Soft delete (`deleted_at`) | Customers expect "trash/undo" | Every query must filter it; unique constraints need partial indexes; needs a purge job after the retention period |
| Archive table | Large append-heavy histories | Two places to query |
If soft delete is chosen, enforce it in the scoped repository or a view so no query forgets the filter.

## Audit and history
- `audit_log(id, tenant_id, actor_id, actor_type, action, entity, entity_id, before, after, ip, at)`
  append-only; no update/delete permission for the app role; sensitive fields redacted or hashed.
- Row-level history only where the product needs it (versions of a document); otherwise audit events suffice.

## Relationships worth modeling explicitly
Membership (user-tenant-role), invitation, plan/subscription/entitlement, API key, webhook endpoint,
file (metadata row + object key), notification preference, job/run record, usage record. Each is
tenant-owned except the global user and global catalog tables, which must be listed as global on purpose.

## Hierarchies and trees
Adjacency list (`parent_id`) is the default; use recursive queries for reads. Closure table or
materialized path when you need fast subtree reads and moves are rare. Always keep the tenant key on every node.

## Review checklist
- [ ] Tenant key, composite FKs, per-tenant unique constraints, index order.
- [ ] Constraints in the database, not only in code.
- [ ] No floats for money; UTC timestamps.
- [ ] Enum values documented; dictionary updated in the same commit.
- [ ] Migration follows expand-contract (see `db-migrations`).
- [ ] New columns have a decision for backfill, null policy and default.
