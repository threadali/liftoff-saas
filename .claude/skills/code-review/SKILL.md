---
name: code-review
description: Review a diff or PR for correctness, tenant safety, security, simplicity, tests and maintainability, with ranked, actionable findings. Use before merging, or when the user asks to review code.
---
# Code review

1. Get context: PR description / issue, acceptance criteria, `git diff <base>...HEAD`.
2. Review in this order, stop to report blockers early:
   - Correctness: does it do what the criteria say? Edge cases, error paths, concurrency, time zones.
   - Tenant & authz: every query scoped; server-side permission checks; no client-trusted ids.
   - Security: input validation, injection, secrets, SSRF, uploads, webhooks.
   - Data: migration safety, indexes, N+1, transaction boundaries.
   - Tests: do they fail without the change? cross-tenant/permission cases present?
   - Simplicity: smaller way to do it? unused code, speculative abstraction, scope creep.
   - Behaviour preservation: anything removed or changed silently?
3. Each finding: file:line · problem · concrete failure scenario · fix · severity
   (blocker / should-fix / nit). No praise padding; say "no issues found" if true.
4. For auth/billing/data-access diffs also run the `security-reviewer` agent.
