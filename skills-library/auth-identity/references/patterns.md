# Auth implementation patterns (examples, not mandates)

## Session cookie (all stacks)
Cookie flags: `HttpOnly; Secure; SameSite=Lax` (Strict for admin areas); name with `__Host-` prefix when
possible. Rotate the session id at login and on privilege change. Store a hash of the session secret
server-side. Idle timeout and absolute timeout are product decisions (for example 30 days remember-me,
shorter for admin). Keep `user_id`, `active_tenant_id`, `created_at`, `last_seen_at`, `ip/user-agent` summary.

```ts
// TypeScript / Node, illustrative
const raw = randomBytes(32).toString('base64url');
await db.session.create({ data: { idHash: sha256(raw), userId, activeTenantId, expiresAt } });
res.cookie('__Host-sid', raw, { httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge });
```
Django: use the built-in session framework with `SESSION_COOKIE_SECURE`, `SESSION_COOKIE_HTTPONLY`,
`CSRF_COOKIE_SECURE`; call `cycle_key()` at login. Laravel: `session()->regenerate()` after login,
`config/session.php` secure/same-site settings.

## Password handling
Use the framework hasher (Argon2id or bcrypt through the library, tuned per its current guidance:
verify live). Never invent a scheme. Compare in constant time (the library does). Check candidates
against a breached-password service using k-anonymity (only a hash prefix leaves your server). Minimum
length over composition rules. Rate-limit by account and by IP; return the same message and similar
timing for unknown email and wrong password. Rehash on login if parameters are outdated.

## Single-use tokens (reset, invite, magic link, email verification)
```python
# Python, illustrative
raw = secrets.token_urlsafe(32)
Token.objects.create(hash=sha256(raw), purpose="invite", tenant_id=tenant.id, email=email,
                     expires_at=now()+timedelta(days=7), used_at=None)
# redeem: look up by hash, check purpose, expiry, used_at is None, then mark used in the same transaction
```
Store only the hash; one purpose per token; short life (reset 30-60 minutes; invite days). On redeem,
`UPDATE ... WHERE used_at IS NULL` and check rows affected, so two clicks cannot both win.

## Invitation flow
1. Admin with permission `members.invite` creates invite (tenant from session, role capped at the
   inviter's own level).
2. Email contains a link with the raw token. The page shows tenant name and inviter.
3. Acceptor signs in or signs up *with the invited email* (or confirms via the emailed link); membership
   is created for the tenant stored on the invite, never one from the URL or form.
4. Invite is consumed; existing members are not downgraded; duplicates are idempotent.

## Tenant switching
`POST /session/tenant {tenantId}` -> verify membership and status server-side -> update the session
row -> return new context. Do not issue a token that embeds a role you do not re-check on sensitive calls.

## OIDC / SAML per tenant (shape only)
Table `sso_connection(tenant_id, protocol, issuer, client_id, secret_ref, domain, enforced, status)`.
Login by email domain or tenant slug -> redirect to that tenant's identity provider. On callback verify:
state and nonce (OIDC, PKCE), signature, issuer, audience, expiry, and for SAML the assertion
signature plus replay protection (store assertion ids). Map the external subject to
`membership.external_id`. Prefer a maintained library; do not parse XML signatures by hand.
Domain verification: tenant adds a DNS TXT record you generate; re-check periodically.
SCIM endpoint (when required): bearer token per tenant, `/Users` create/patch/deactivate,
deactivation revokes sessions and API keys the same minute.

## API keys
```
format: sk_live_<8-char public id>_<32 byte secret>   (prefix lets scanners and users spot leaks)
store: public id + sha256(secret) + tenant_id + scopes + created_by + last_used_at + expires_at
show the full key once; list shows prefix and last four only; rotate = create new, grace, revoke old
```
Each request: find by public id, compare hash in constant time, load tenant from the key row, check
scope against the route. Rate limit per key. Keys die when their creator is removed, if policy says so.

## Laravel and Django specifics worth knowing
Laravel: Sanctum for SPA cookie auth or personal access tokens, Fortify for flows, policies for
authorization. Django: `django-allauth` or the project's chosen package for social and MFA (verify the
package is maintained), `django-axes`-style lockout, DRF token classes only for API clients.
Verify package names and maintenance live before adopting.

## Step-up authentication (example)
Store `session.reauthed_at`. Sensitive routes require `now - reauthed_at < 10 minutes`, otherwise return
a "reauth required" response and let the UI prompt for password, passkey or MFA code. Do it on the
server; a UI-only prompt is not a control.

## Logout everywhere
Keep `user.session_version` (integer). Sessions copy it at creation; any mismatch is invalid. Bumping it
revokes every session at once with a single write. Do the same for API-key epochs when a member is removed.

## Social login (OIDC) callback checklist
exact redirect URI registered; `state` bound to the browser session; PKCE; verify `iss`, `aud`, `exp`;
require `email_verified`; match existing user by verified email only after proving control; store the
provider subject id, not just the email (emails change).
