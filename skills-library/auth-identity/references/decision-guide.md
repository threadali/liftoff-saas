# Auth decision guide

Product names, prices and quotas change quickly. Anything about a specific provider must be verified
live (`stack-selector`), with source and date, before it goes in an ADR.

## 1. Build vs framework-native vs managed identity provider
| Option | Good when | Watch out for |
|---|---|---|
| Framework-native (Django auth, Laravel Fortify/Breeze, Rails, ASP.NET Identity, etc.) | Server-rendered app, one codebase, small team | You still own MFA, SSO, breach checks and recovery UX |
| Managed identity provider (hosted login, orgs, SSO add-on) | Need SSO/SCIM soon, no appetite for auth ops | Per-user or per-connection pricing, lock-in, data location, outage dependency, how "organizations" map to your tenants |
| Open-source identity server self-hosted | Control, cost at scale, data residency | You run, patch and back it up; upgrades are your job |
| Hand-rolled | Almost never | Timing attacks, token handling, reset flaws; do not do this for production |
Selection questions: does it model organizations and memberships the way we do? Can we export users
(exit cost)? Does it support passkeys, SAML, SCIM, custom domains for login, audit events, webhooks?
Is session revocation immediate? What does it cost at 10x users?

## 2. Cookie session vs token
| | Server session cookie | Short-lived access token + refresh token |
|---|---|---|
| Best for | Browser apps on one domain | Mobile apps, third-party API clients, SPAs on another origin |
| Revocation | Delete the row: instant | Access token valid until expiry; revoke refresh, keep expiry short (minutes) |
| Storage in browser | httpOnly, secure, SameSite cookie | Refresh token in httpOnly cookie; avoid localStorage for long-lived tokens |
| CSRF | Needs protection (SameSite + token) | Lower for bearer headers, higher if refresh is a cookie |
| Scaling | Session store (database or cache) | Stateless checks, but a deny-list is often needed anyway |
Default: server-side session cookie for the web app; tokens only for the public API and mobile.

## 3. Sign-in methods
| Method | Pros | Cons |
|---|---|---|
| Email + password | Familiar | Credential stuffing, reset support load |
| Magic link / emailed code | No password to leak | Email delivery dependency, link prefetch by scanners (use a confirm click, single use) |
| Social login | Low friction | Account linking edge cases; verify the provider says the email is verified |
| Passkeys (WebAuthn) | Phishing resistant, fast | Recovery and device-loss design needed |
| Enterprise SSO (SAML / OIDC) | Required by larger buyers | Per-tenant config, domain verification, support burden |
Account linking rule: link a social identity to an existing account only after proving control of the
email (or while logged in). Never merge on an unverified email.

## 4. MFA options
Authenticator app codes (TOTP): widely supported, phishable. Passkeys / security keys: strongest.
SMS codes: weakest (SIM swap), cost per message, use only as a fallback if at all. Always provide
one-time recovery codes (hashed at rest) and a re-enrolment path through support with identity checks.

## 5. SSO and provisioning
| Capability | What it does | When to build |
|---|---|---|
| OIDC / SAML login | Employees sign in with the company identity provider | First enterprise request |
| Domain verification | Tenant proves it owns `@company.com` (DNS TXT) | Before enabling auto-join or enforced SSO |
| JIT provisioning | Create the member at first SSO login | With SSO |
| SCIM | Directory creates, updates, deactivates users automatically | When customers need automatic offboarding |
| Enforce SSO | Password login disabled for that tenant's members | After the owner has a break-glass path |
Plan packaging: SSO and SCIM are commonly sold on higher plans (see `billing-subscriptions`).

## 6. Multi-tenant identity shapes
- One global login, many memberships (recommended): the same person works for several customers.
- Separate user pool per tenant: same email can exist in two tenants; simpler isolation, worse UX, no
  cross-tenant switch. Choose only for white-label or regulated cases.
Record the choice in the ADR with `tenancy-architect`.

## 7. Questions to answer before building
1. Who are the actors (end users, tenant admins, our staff, API clients, service accounts)?
2. Which sign-in methods at launch, which later?
3. Is there a regulated audience that requires MFA, session timeouts or IP allow-lists?
4. What happens when a member is removed: sessions, tokens, API keys, shared items?
5. What is the account-recovery path for a locked-out owner (with identity checks)?

## 8. Recommended defaults (override with evidence)
- Web app: server session cookie, email + one social login, authenticator-app MFA, passkeys as an option.
- API: scoped, hashed API keys per tenant; OAuth only if third parties build on you.
- Enterprise: add OIDC/SAML when the first buyer asks; sell it on a higher plan.
- Keep an `auth` adapter (interface: `signIn`, `signOut`, `currentUser`, `revokeSessions`) so a managed
  provider can replace framework auth later without touching feature code.

## 9. Migration notes
Moving from one provider to another: export users with hashes if the format is portable (verify), or
migrate lazily at login (verify against old system once, rehash into the new one). Plan the cutover
with the expand-contract approach from `db-migrations`; keep both paths until traffic proves the new one.
