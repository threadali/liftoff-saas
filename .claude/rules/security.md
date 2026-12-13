---
description: Always-on security baseline for any SaaS code
---
# Security baseline
- Treat all input as untrusted: bodies, params, headers, cookies, files, webhooks, LLM output.
- Authorize on the server for every protected operation. Hidden UI is not authorization.
- Never trust a client-supplied user id, tenant id, role, plan, price or permission.
- Secrets stay server-side and come from env/secret store. Nothing secret in client bundles.
- Validate at boundaries with a schema; encode output for its context (HTML, SQL, shell, URL).
- Log security events (auth, permission denied, role/billing changes) without tokens, passwords,
  payment data or unnecessary personal data.
- New dependency: check maintenance, license and known advisories first; prefer fewer deps.
