---
name: security-audit
description: Run a SaaS security audit and threat model - tenant isolation, authn/authz, OWASP risks, secrets, dependencies, headers, rate limits, LLM risks - with prioritized fixes. Use before launch, before big releases, or after security-sensitive changes.
---
# Security audit

1. Threat model (`docs/05-security/threat-model.md`, from `templates/docs/threat-model.md`): assets (tenant data, credentials, billing,
   admin), actors (anonymous, user, tenant admin, other tenant, staff, compromised dependency),
   entry points, trust boundaries. Rank threats by likelihood × impact.
2. Check, with evidence from the code and config:
   - Isolation: tenant scoping in queries, caches, search, files, jobs, exports; data-layer policies on.
   - AuthN/AuthZ: session security, MFA, reset flow, permission matrix enforced server-side.
   - Input/output: injection, XSS, SSRF, path traversal, deserialization, open redirects.
   - Secrets: none in git history (`node scripts/kit.mjs secrets --history`), rotated, least privilege.
   - Dependencies: run the stack's audit tool; note criticals with fix versions (verified now).
   - Transport/headers: TLS, HSTS, CSP, cookies flags, CORS allowlist.
   - Abuse: rate limits on auth, signup, costly and AI endpoints; bot protection where needed.
   - Webhooks, uploads, admin console, logging of sensitive data, backups encrypted.
   - AI: prompt injection to tools/data, output handling, cross-tenant retrieval.
3. Output: findings table (severity, evidence, exploit scenario, fix, owner). Fix criticals before launch.
