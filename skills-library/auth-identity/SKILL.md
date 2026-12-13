---
name: auth-identity
description: Implement authentication and identity for a multi-tenant SaaS - signup, login, sessions, MFA, passwordless, social login, enterprise SSO, invitations and account recovery. Use when building or changing any login, session or identity flow.
---
# Auth & identity

Decide build vs managed provider in `stack-selector` (research current options). Then:
- **Model**: user (global identity) ↔ membership (user, tenant, role) ↔ tenant. Users may belong to
  several tenants; the active tenant is part of the session and re-verified server-side.
- **Sessions**: httpOnly, secure, same-site cookies or short-lived tokens + rotation; server-side
  revocation; logout everywhere; session list for the user.
- **Passwords** (if used): modern slow hash via the framework/provider, breach-list check, no
  composition theatre, rate-limit + lockout with backoff, uniform error messages.
- **MFA**: TOTP/passkeys; recovery codes; enforce per tenant policy.
- **Enterprise**: SSO (SAML/OIDC) per tenant, domain verification, SCIM provisioning when required.
- **Invitations**: signed, expiring, single-use; bind to email; tenant chosen by inviter, not invitee.
- **Recovery**: email verification, reset tokens single-use and expiring, notify on change.
- **Audit**: log sign-in, failures, MFA changes, role changes — with tenant id, no secrets.
Tests: unauthorized access, expired/reused tokens, tenant switch to a tenant without membership,
rate limits.
