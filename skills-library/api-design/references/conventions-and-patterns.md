# Conventions and patterns (examples, not mandates)

## Naming
- Plural nouns for collections: `/projects`, `/projects/{id}/tasks`. Max two levels of nesting; beyond that
  expose the child at the top level with a filter.
- Actions that are not CRUD: `POST /projects/{id}/archive` or a sub-resource (`/exports`). Verbs only for real actions.
- JSON fields: one casing (snake_case or camelCase) everywhere. Timestamps ISO 8601 UTC. Money: integer
  minor units plus currency code. Ids as strings.
- Tenant: not in the path for self-service routes (`/projects`), since the session decides. Admin or
  partner APIs that span tenants use a separate prefix and credential type.

## Pagination
Cursor-based for growing lists: `?limit=50&cursor=<opaque>`; response `{ "data": [...], "next_cursor": "..." }`.
- Stable total order (for example `created_at, id`) so pages do not skip or repeat.
- Max `limit` enforced (for example 100); default modest.
- Cursor is opaque and signed or encodes only position, never SQL; it is tenant-bound (a cursor from tenant A fails for B).
- Offset pagination only for small, rarely changing lists; avoid counting everything on every call.

## Filtering and sorting
Allow-list fields: `?status=active&sort=-created_at`. Reject unknown fields with a 400 that lists valid ones.
Never pass user input into SQL fragments or ORM raw clauses. Search endpoints cap query length and result count.

## Errors: one shape
```json
{ "error": { "code": "validation_failed", "message": "Name is required.",
             "details": [{ "field": "name", "issue": "required" }], "request_id": "req_8f2c..." } }
```
| Status | When |
|---|---|
| 400 | Malformed or invalid input |
| 401 | No or invalid credentials |
| 403 | Authenticated but not allowed (use 404 when existence must stay hidden) |
| 404 | Not found, or not yours |
| 409 | Conflict (duplicate, version mismatch) |
| 410 | Gone (expired link, removed version) |
| 422 | Valid syntax, fails business rules (pick 400 or 422 and stay consistent) |
| 429 | Rate limited, with `Retry-After` |
| 402 / 403 with `reason: plan_limit` | Entitlement problem |
| 5xx | Our fault; never include stack traces or internals |
Stable machine codes (`code`) for clients; messages are for humans and may change. Always return and log `request_id`.

## Idempotency keys
For POSTs that create or charge: client sends `Idempotency-Key: <uuid>`. Server stores
`(tenant_id, key) -> request hash, response, status` for 24 hours; a repeat with the same body returns the stored
response; the same key with a different body is a 422/409. Run the stored-key check and the side effect in
one transaction or with a lock, so concurrent retries cannot both run.
```ts
// TypeScript, illustrative
const hit = await idem.get(tenantId, key);
if (hit) return hit.requestHash === hash(body) ? replay(hit) : conflict();
const res = await withLock(`${tenantId}:${key}`, () => handler(body));
await idem.put(tenantId, key, hash(body), res);
```
```python
# FastAPI/Django, illustrative: wrap as a decorator; store in the database, not process memory
@idempotent(ttl=timedelta(hours=24))
def create_invoice(request): ...
```
```php
// Laravel, illustrative: middleware keyed by tenant and header, storing the response in a table
Route::post('/invoices', [InvoiceController::class, 'store'])->middleware('idempotent');
```

## Optimistic concurrency
Return an `ETag` or a `version` field; updates send `If-Match` or `version`; mismatch gives 409 (or 412) and the
current state, so two editors cannot silently overwrite each other.

## Bulk and async
- Bulk endpoints accept a capped array, return per-item results (`207`-style body or a results array),
  never all-or-nothing surprises without saying so.
- Long operations return `202 Accepted` with `{ "job_id", "status_url" }`; the status resource is tenant-scoped
  and shows progress, result link or error (see `background-jobs`).
- Exports and imports go through file-storage with signed links (`file-storage`).

## Rate limits and quotas
Buckets per tenant and per credential; stricter on auth, search and export; headers such as
`RateLimit-Limit`, `RateLimit-Remaining`, `Retry-After` (check the current standard names). Plan-based quotas
come from entitlements. Return 429 early, cheaply, before heavy work. Protect against one tenant starving others.

## Input handling
Schema validation at the edge (strict types, max lengths, enums); reject unknown fields or ignore them
explicitly; whitelist assignable fields (no mass assignment of `tenant_id`, `role`, `plan`, `owner_id`);
cap body size; set timeouts; normalise unicode where it matters for uniqueness.

## Idempotent and safe methods
GET/HEAD no side effects; PUT/DELETE idempotent; PATCH with merge semantics documented (JSON Merge Patch
or explicit field set); POST non-idempotent unless a key is supplied.

## Caching
`Cache-Control: private` for tenant data; never cache tenant responses on a shared cache without a key
that includes the tenant; `ETag` for conditional GET; mutations invalidate by tenant-scoped keys.
