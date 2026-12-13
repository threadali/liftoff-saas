# Threat modelling and audit checklist

## 1. Light threat model in one hour
1. Draw the system: browser, API, database, queue, storage, third parties, admin console. Mark trust boundaries (internet, tenant, staff, vendor).
2. List assets: tenant data, personal data, credentials and keys, billing data, audit logs, source code, build pipeline.
3. List actors: anonymous visitor, user, tenant admin, user of another tenant, support staff, vendor, attacker with a leaked key.
4. For each boundary crossing ask six questions (STRIDE as a prompt, not a ritual): can someone pretend to be someone else, change data they should not, deny doing it, read what they should not, take the service down, gain more rights?
5. Write threats as sentences: "A member of tenant B guesses an invoice id and downloads tenant A's PDF."
6. Score likelihood and impact (low, medium, high), decide: fix, reduce, accept (with a name and a date), transfer.
7. Re-run the model when a new entry point, integration or data class appears.

## 2. Tenancy checklist
| Check | How to verify |
|---|---|
| Tenant derived from verified session only | grep handlers for tenant ids read from body, query, headers |
| Every query on tenant tables scoped | review repositories; run tests as tenant B against A's ids |
| Data-layer policy or scoped repository present | inspect policies; try a raw query without scope in a test |
| Unique constraints include tenant key | read schema |
| Caches, search, files, queues, rate limits keyed by tenant | grep key builders; inspect storage paths |
| Exports, reports, counts, autocomplete, error messages | test as B; check for leaks via totals and timing differences |
| Background jobs carry tenant id and re-establish context | read job payloads |
| Staff cross-tenant access separate and audited | read admin code and audit entries |
| Tenant deletion removes data in all stores | run on a test tenant, then search every store |

## 3. Authentication
- [ ] Passwords hashed with a modern slow algorithm (verify the library default live, as of 2026-12-13); no custom crypto.
- [ ] Reset tokens single-use, short-lived, stored hashed, not leaked in logs or referrers.
- [ ] Generic responses on login and reset (no account enumeration), with rate limits.
- [ ] Sessions rotate on login and privilege change; logout and "log out everywhere" work; idle and absolute timeouts decided.
- [ ] MFA available, required for staff and tenant admins by default recommendation; recovery flow is not a bypass.
- [ ] Email change and invite flows verify the new address and re-authenticate for sensitive changes.
- [ ] API keys: shown once, stored hashed, scoped, expirable, last-used visible.
- [ ] OAuth and SSO: state and PKCE checked, redirect URIs exact-matched, account linking verified.

## 4. Authorization
- [ ] Permission matrix exists (role x action x resource) and is tested.
- [ ] Checks happen on the server for each operation, including object-level (can this user touch this id).
- [ ] No role, plan or price accepted from the client; mass assignment blocked by allowlists.
- [ ] Entitlements read from the single source, not scattered conditions.
- [ ] Impersonation is time-boxed, audited, and cannot change credentials or billing.

## 5. Input and output
- [ ] Schema validation at boundaries; reject unknown fields where practical.
- [ ] Parameterized queries; no string-built SQL; ORM raw calls reviewed.
- [ ] Output encoding by context; user HTML sanitized with a maintained library; CSP as a second layer.
- [ ] CSRF protection for cookie-authenticated state changes (token or same-site policy plus origin check).
- [ ] SSRF: user-supplied URLs fetched through an allowlist or a guarded client that blocks private, loopback, link-local and metadata addresses and re-checks after redirects.
- [ ] File uploads: size limit, type by content, random storage names, stored outside the web root or on object storage with private access and signed links, scanned if risk warrants.
- [ ] Path handling: no user input in file paths without normalisation and a base-directory check.
- [ ] Redirects only to allowlisted destinations; deserialization only of trusted formats.

## 6. Secrets and supply chain
- [ ] Secret scan of working tree and git history clean; rotate anything ever committed.
- [ ] Separate secrets per environment; least privilege for database users and cloud roles.
- [ ] CI tokens scoped, actions pinned, no secrets echoed; forks cannot reach secrets.
- [ ] Dependency audit run now with output saved; criticals have fix versions or mitigations; lockfile committed.
- [ ] Build produces reproducible artefacts from reviewed commits only.

## 7. Browser and transport
- [ ] HTTPS everywhere; HSTS once stable; no mixed content.
- [ ] Cookies: Secure, HttpOnly, SameSite as appropriate, narrow domain and path.
- [ ] CORS allowlist, not wildcard with credentials.
- [ ] Content security policy tested in report-only mode first; frame-ancestors set; referrer policy; no sensitive data in URLs.

## 8. Webhooks (incoming and outgoing)
- [ ] Incoming: signature on the raw body, timestamp tolerance, event idempotency, account check.
- [ ] Outgoing: signed, retried with backoff, per-tenant secrets, SSRF guard on customer URLs, payload minimal.

## 9. Operations
- [ ] Logs contain no secrets, tokens or payment data; security events logged (auth, permission denied, role change, export).
- [ ] Backups encrypted, access limited, restore tested (see `compliance-privacy`).
- [ ] Error pages and API errors do not reveal stack traces, queries or internal hostnames.
- [ ] Admin console: separate auth, MFA, network limits, no raw database console in production.
- [ ] Incident process and a contact route for reporters exist (`/.well-known/security.txt` is one convention).

## 10. LLM features
- [ ] Prompt injection from user content and documents cannot trigger tools or leak other tenants' data.
- [ ] Retrieval filters by tenant in the query itself; no shared context across tenants.
- [ ] Tool calls authorized as the acting user; output treated as untrusted (escaped, schema-validated).
- [ ] Per-tenant spend limits; logs of prompts handled under the privacy rules.
