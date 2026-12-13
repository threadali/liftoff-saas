# Growth levels: Solo, Teams, Enterprise

`project.yml -> level` says how far the product has grown. Pick the lowest level that is true today
and keep the next step cheap.

| Level | Who pays | Tenancy model | What exists |
|---|---|---|---|
| **Solo** | One person | Pooled, one hidden workspace per user | Personal accounts; every user still gets a hidden one-member workspace/account id from day one |
| **Teams** | A team or company | Pooled with RLS (default) | Organisations/workspaces, members, roles, invites, per-seat or per-workspace billing |
| **Enterprise** | A large company | Hybrid: pooled plus schema or database per tenant where a contract needs it | SSO/SCIM, dedicated data, data residency, audit log, admin controls |

## Solo
- Sign-up creates a user **and** an account (workspace) row, with the user as its only member.
- All data carries `account_id`; scoping reads it from the session. The user never sees the word
  "workspace". This costs one table and one column per table and removes the painful retrofit later.
- Rule: scope data by account id from the session. Full tenancy rules (`.claude/rules/tenancy.md`) are optional.

## Solo to Teams
1. Reveal the account in the UI as a workspace: name, switcher, settings.
2. Add `memberships(user_id, account_id, role)`; move "owner" from a column to a membership row.
3. Add invites (token, expiry, role), role checks in the data layer, and member limits per plan.
4. Switch billing from per user to per workspace or per seat; migrate existing subscriptions.
5. Turn on the full tenancy rules, RLS and cross-tenant negative tests (`lifecycle-and-tests.md`).
6. Migration: no data move is needed if step 1 of Solo was followed; if not, create one account per
   existing user, backfill `account_id` everywhere, then add NOT NULL and the composite unique indexes.

## Teams to Enterprise
1. Add SSO (SAML/OIDC) per organisation, then SCIM provisioning; keep password login as a fallback switch.
2. Add an audit log (who, what, when, from where) that tenants can export.
3. For the few customers who need it, move them to a silo: schema or database per tenant, using
   `model-comparison.md` and the pool-to-silo move in `lifecycle-and-tests.md`. Keep the pooled
   path as the default; route by tenant id in the connection layer.
4. Add data residency: choose the region at tenant creation, pin storage, backups, queues and logs to it.
5. Add per-tenant limits, retention and deletion/export guarantees; update the security questionnaire pack.
6. Migration: roll out one pilot tenant first; run migrations across all silos with a tracked per-tenant version.

## Rules of thumb
- Never skip the hidden account at Solo; every later step depends on it.
- Move up only when a real customer needs it. Record the change as an ADR and update `level`.
