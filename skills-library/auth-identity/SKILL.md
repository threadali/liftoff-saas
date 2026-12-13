---
name: auth-identity
description: Implement authentication and identity for a multi-tenant SaaS - signup, login, sessions, MFA, passkeys, social login, enterprise SSO/SCIM, invitations, account recovery and API keys. Use when building or changing any login, session, token or identity flow, or when a customer asks for SSO.
---
# Auth and identity

Identity answers "who is this?". Which tenant they act in and what they may do belong to
`tenancy-architect` and `access-control`. The tenant id never comes from the client; it comes from a
verified session plus a membership row.

## Procedure
1. **Decide build vs managed provider** with `references/decision-guide.md`, then run `stack-selector`
   for the current provider options (never pick from memory). Default for a small team: managed or
   framework-native auth, not hand-rolled crypto.
2. **Model**: `user` (global identity) - `membership` (user, tenant, role, status) - `tenant`. Users may
   belong to several tenants. The active tenant lives in the session and is re-verified on use.
3. **Sessions**: pick cookie sessions or short-lived tokens with rotation (guide in the reference);
   revocation on the server; "log out everywhere"; a session list the user can see.
4. **Credentials**: slow password hash from the framework, breach-list check, rate-limit and backoff,
   uniform error messages; offer passkeys or magic links where the audience suits it.
5. **MFA**: authenticator app and passkeys first, recovery codes, tenant policy can require it; step-up
   before sensitive actions (change email, billing, API keys).
6. **Invitations**: single-use, expiring, bound to an email, tenant chosen by the inviter.
7. **Recovery**: verified email, single-use expiring reset token, notify on every credential change,
   revoke other sessions after a reset.
8. **Enterprise** (only when a customer needs it): SAML/OIDC per tenant, domain verification, JIT
   provisioning vs SCIM, enforce-SSO switch. See `references/patterns.md`.
9. **API keys and service accounts**: scoped, hashed at rest, shown once, rotatable, tied to a tenant.
10. **Audit** sign-ins, failures, MFA and role changes with tenant id and no secrets.
11. Run `references/security-and-tests.md` before calling it done.

## Questions for the user (with defaults)
- "Do people sign in with email and password, a magic link, Google/Microsoft, or all?" Default: email +
  one social option + passkeys later.
- "Will large customers ask for company single sign-on?" Default: not at launch; design the identity
  table so it can be added; quote SSO as a higher plan.
- "Can anyone from a company domain join automatically?" Default: no; invitation or admin approval.
- "Must some tenants force two-step sign-in?" Default: optional per tenant, required for owners of paid plans.

## Done when
- Sign-up, login, logout, reset, invite and tenant switch work end to end in a browser.
- Expired, reused and forged tokens are rejected; rate limits trigger.
- A user without membership cannot select a tenant; removed members lose access immediately.
- Secrets and tokens never appear in logs; cookies are httpOnly, secure and same-site.

## Load more
- `references/decision-guide.md`: managed vs built-in vs custom; cookie vs token; MFA and SSO options compared.
- `references/patterns.md`: example code (Node, Django, Laravel) for sessions, invitation tokens, SSO and API keys.
- `references/security-and-tests.md`: attack checklist and test list; read before shipping or reviewing auth code.
- Related: `access-control` (permissions), `notifications` (auth emails), `compliance-privacy`.
