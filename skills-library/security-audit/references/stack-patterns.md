# Security fix patterns (examples; adapt to the project's stack)

None of these are required libraries. They show the shape of a fix so it can be rebuilt in any stack.

## 1. Tenant scoping that cannot be forgotten
### Example: row-level policy in a SQL database (generic SQL)
```sql
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON projects
  USING (tenant_id = current_setting('app.tenant_id')::uuid);
-- app sets it per request/transaction after authentication: SET LOCAL app.tenant_id = '<verified id>';
```
Check: the application role must not own the table or bypass policies; test with a raw query in a test.

### Example: scoped repository (TypeScript)
```ts
class ProjectRepo {
  constructor(private db: Db, private ctx: { tenantId: string }) {}
  get(id: string) { return this.db.one('select * from projects where id=$1 and tenant_id=$2', [id, this.ctx.tenantId]); }
}
```
### Example: Python / Django-style manager
```python
class TenantManager(models.Manager):
    def for_ctx(self, ctx): return self.get_queryset().filter(tenant_id=ctx.tenant_id)
```
Ban the unscoped manager in tenant code with a lint rule or a code-review rule.

## 2. Security headers (example middleware values)
```
Strict-Transport-Security: max-age=31536000; includeSubDomains   (after confirming every subdomain serves HTTPS)
Content-Security-Policy: default-src 'self'; frame-ancestors 'none'; object-src 'none'   (extend per need, test in report-only first)
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: camera=(), microphone=(), geolocation=()
```
Verify live current best practice (as of 2026-12-13) with an official source such as a browser vendor or OWASP documentation.

## 3. Rate limiting
- Key by tenant plus user for normal endpoints, by IP plus account name for login and reset.
- Tight limits on login, reset, signup, invite, search, export and AI calls; return a clear 429 with a retry hint.
- Use a shared store so limits hold across instances; fail closed on costly endpoints, open on cheap ones.
```python
# example token-bucket check (pseudo)
if not limiter.allow(key=f"login:{ip}:{email_hash}", rate="5/min"): return 429
```

## 4. SSRF-safe fetch (sketch)
1. Parse the URL; allow only http and https; reject credentials in the URL.
2. Resolve the hostname; reject private, loopback, link-local, multicast and cloud metadata ranges (IPv4 and IPv6).
3. Connect to the resolved address (pin it) to avoid DNS rebinding; follow redirects manually and repeat the checks.
4. Set short timeouts and a response size cap; run in an environment with no internal network access if possible.

## 5. Upload handling
Random storage name; content-type sniffed from bytes; size and count limits per tenant; private bucket with short-lived signed URLs bound to the tenant path (`tenant/<id>/...`); never serve user files from the app's own origin; strip metadata of images if privacy matters.

## 6. Webhook signature check (shape, any language)
```
raw = request.body_bytes              # before JSON parsing
expected = hmac_sha256(secret, timestamp + "." + raw)
if not constant_time_equal(expected, header_signature): reject
if abs(now - timestamp) > 5 min: reject
if event_id already processed: return 200
```
Use the provider's official verification helper when it has one.

## 7. API keys
Generate 32+ random bytes, show once, store only a hash plus a short prefix for lookup, bind to a tenant and scopes, record last use, allow rotation with overlap.

## 8. Safe error handling
Return a generic message and a request id; log details server-side; 404 (not 403) for resources of other tenants so existence is not confirmed.

## 9. CI security jobs (shape)
Dependency audit, secret scan on history, static analysis for the language, container or image scan if images are used, PR dependency review. Run nightly plus on PRs; see `ci-cd-deploy`. Tool choice: verify live.

## 10. Session cookie example (shape)
```
Set-Cookie: sid=<random>; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=<decided lifetime>
```
Rotate the id at login; store sessions server-side or sign tokens with a rotating key; keep a revocation path.

## 11. Password reset example (shape)
Generate a random token, store only its hash with expiry and user id; email a link; on use compare hashes in constant time, invalidate all sessions, delete the token; respond identically whether or not the email exists.
