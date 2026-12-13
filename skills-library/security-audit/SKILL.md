---
name: security-audit
description: Run a SaaS security audit and threat model - tenant isolation, authentication and authorization, injection, SSRF, uploads, secrets, dependencies, headers, rate limits, webhooks, admin tooling, LLM risks - with evidence and prioritized fixes. Use before launch, before big releases, after security-sensitive changes, or when a customer sends a security questionnaire.
---
# Security audit

Goal: find the ways a stranger, another customer, a staff member or a bad dependency could hurt a
tenant, and prove each check with evidence from the code and the running app.

## Ask first (plain words, recommended default)
1. "What would hurt most if it leaked or broke?" Default: other tenants' data, credentials, billing.
2. "Is there a staging copy I may attack safely?" Default: audit code and config first; active tests only on staging, never production.
3. "Any customer or contract requiring a named standard or a penetration test?" Default: unknown, note it, see `compliance-privacy`.
4. "How fast can you ship a fix?" Default: criticals same day, highs within a week; this sets the report's deadlines.
5. "Who receives vulnerability reports?" Default: a `security@` address and a published policy file.

## Procedure
1. **Scope and threat model** (`docs/05-security/threat-model.md` from `templates/docs/threat-model.md`):
   assets, actors (anonymous, user, tenant admin, other tenant, staff, compromised dependency or
   vendor), entry points, trust boundaries. Rank threats by likelihood x impact. See
   `references/threat-modeling-and-checklist.md`.
2. **Tenant isolation first.** Trace tenant identity from session to every query, cache key, file
   path, search index, queue message, export and log. Run the cross-tenant tests; if none exist, write them.
3. **AuthN and AuthZ.** Session or token lifetime and storage, MFA, password reset, invite and
   email-change flows, SSO, API keys (hashed, scoped, revocable), permission matrix enforced on the server.
4. **Input and output.** Injection (SQL, command, template, NoSQL), XSS, CSRF, SSRF, path traversal,
   unsafe deserialization, open redirect, mass assignment, file upload handling.
5. **Secrets and supply chain.** `node scripts/kit.mjs secrets --history`, rotation, least privilege,
   dependency audit (run the stack's tool, note fixed versions verified now), lockfiles, CI permissions.
6. **Transport and browser.** TLS, HSTS, CSP, cookie flags, CORS allowlist, frame protection.
7. **Abuse.** Rate limits per tenant and per IP on login, signup, reset, invite, search, export, AI and
   other costly endpoints; bot protection where needed; lockout without enabling account denial.
8. **Webhooks, uploads, admin console, logs, backups, AI.** See the reference for specifics.
9. **Report** in the findings format with severity, evidence, exploit scenario, fix, owner, deadline.
   Fix criticals before launch; schedule the rest. Re-test each fix and record the result.

## Done when
- A written threat model with a ranked list exists and is dated.
- Each area above has evidence (file and line, command output, test name) or an `Unknown` with the reason.
- Cross-tenant negative tests pass for every tenant-owned endpoint class (read, list, update, delete, export, search, count).
- No critical or high finding is open without an owner and a date; criticals are fixed and re-tested.
- Findings table delivered; the user has decided on accepted risks in writing.

## Load more
- `references/threat-modeling-and-checklist.md` - threat model method, the full audit checklist with how to verify each item. Read at steps 1 to 8.
- `references/stack-patterns.md` - example fixes in three stacks (scoping, headers, rate limits, SSRF guards, upload rules). Read when writing fixes.
- `references/findings-pitfalls-and-tests.md` - severity scale, report template, security test checklist, common mistakes. Read at step 9.
