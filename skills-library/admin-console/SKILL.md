---
name: admin-console
description: Build the internal back office - tenant lookup, plan overrides, support impersonation with audit, feature flag control, usage and health views. Use when support or operations need tooling.
---
# Admin console

- Separate app/route group with its own auth (staff identity, MFA required, IP/SSO restriction if
  possible). Staff roles: viewer, support, billing, superadmin.
- Tenant view: profile, plan, usage, members, recent errors, audit log, integrations.
- Impersonation: explicit reason required, time-boxed, banner visible, read-only by default,
  every action audit-logged with staff id; optionally visible to the tenant.
- Overrides (limits, trial extension, credits) go through the entitlement source, logged, reversible.
- Dangerous actions (suspend, delete, data export) need confirmation and, for deletes, a second person
  or delay.
- No raw database console in production admin.
- Reuse the product's design system; speed over polish.
