# API review checklist and tests

## Endpoint review checklist
- [ ] Schema for request and response; examples in the docs.
- [ ] Authentication required unless explicitly public (and listed as public on purpose).
- [ ] Authorization via the policy module; object loaded through the tenant-scoped path.
- [ ] Tenant id from the session or key only; any id in the URL is checked against it.
- [ ] Inputs validated; unknown or privileged fields rejected; sizes capped.
- [ ] Lists: cursor pagination, max limit, allow-listed filters and sorts, stable order.
- [ ] Errors use the common shape and do not leak internals or existence.
- [ ] Side-effect creates accept an idempotency key; retries are safe.
- [ ] Rate limits applied; plan quotas enforced through entitlements.
- [ ] Logged with request id, tenant id, actor; no secrets or personal payloads.
- [ ] Docs and changelog updated in the same commit.
- [ ] Backwards compatible, or the breaking-change process followed.

## Public API extras
| Topic | Rule |
|---|---|
| API keys | Prefix + secret shown once, hashed at rest, scoped (read/write per resource), expiring, rotatable, last-used shown, revoke instantly |
| OAuth for third parties | Only when other products act on behalf of users; exact redirect match, PKCE, narrow scopes, consent screen |
| Scopes | Named like permissions (`projects:read`); an API key never exceeds its creator's permissions |
| Sandbox / test mode | Separate keys and data so developers can test without real effects |
| SDKs | Generate from the schema; semantic versions; publish a changelog; do not hand-write many |
| Status and incidents | A status page and a documented error budget are part of the product |
| Terms | Rate limits, acceptable use and deprecation policy are written and linked in the docs |
| Webhooks | Signed, retried, with a delivery log (see `integrations-webhooks`) |

## Test list
Contract
1. Every response in the test suite validates against the published schema.
2. Schema diff check blocks breaking changes unless a version bump is present.

Security and tenancy
3. No credentials -> 401; invalid or expired -> 401; wrong scope -> 403.
4. Tenant A requests B's object id on every verb -> 404 and B's data unchanged.
5. Body or query includes `tenant_id`, `role`, `plan` -> ignored or rejected.
6. A cursor created for tenant A used by tenant B -> rejected.
7. Search, export, autocomplete and counts do not reveal B's existence.

Behaviour
8. Pagination: no duplicates or gaps across pages while rows are inserted; max limit enforced.
9. Idempotency: same key + same body returns the first result; same key + different body conflicts; two concurrent calls create one object.
10. Concurrency: stale version update gets 409 and does not overwrite.
11. Validation: wrong types, over-long strings, unknown enums, huge payloads produce clean 400s.
12. Rate limit: burst above the limit yields 429 with `Retry-After`; another tenant is unaffected.
13. Errors never include stack traces, SQL, file paths or internal hostnames.
14. Deprecated endpoint responds with the deprecation headers and still works until sunset.

## Example: pagination stability test (Python, illustrative)
```python
def test_cursor_pages_have_no_gaps(client, make_projects):
    make_projects(30)
    seen, cursor = [], None
    while True:
        r = client.get("/projects", params={"limit": 7, "cursor": cursor}).json()
        seen += [p["id"] for p in r["data"]]
        if not r["next_cursor"]: break
        client.post("/projects", json={"name": "late insert"})      # insert mid-walk
        cursor = r["next_cursor"]
    assert len(seen) == len(set(seen))
```

## Pitfalls
- Using the database auto-increment id in URLs (guessable, leaks counts); use random ids.
- Different error shapes per endpoint, so clients need special cases.
- Returning whole objects with internal fields (password hashes, internal notes, other tenants' ids).
- Pagination by offset on a table that changes.
- Quietly changing a field's meaning, or making an optional field required.
- GraphQL resolvers that skip the tenant scope because "the root query did it".
- Treating the front-end as the only client: scripts and customers will call the API directly.
- Putting secrets in query strings (logged everywhere); use headers.
