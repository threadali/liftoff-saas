# Findings, pitfalls and security tests

## 1. Severity scale
| Level | Meaning | Examples | Target |
|---|---|---|---|
| Critical | Cross-tenant data access, auth bypass, remote code execution, leaked production secret | Missing tenant scope on a read endpoint; admin route without auth | Fix before launch; same day if live |
| High | Serious weakness needing some condition | Stored XSS in a shared view; weak reset flow; SSRF to internal network | Within about a week |
| Medium | Real but limited | Missing rate limit on search; verbose errors | Within a month |
| Low | Hardening | Missing header; long session lifetime | Backlog |
| Info | Observation | Unused dependency | Optional |
Give the reason for the level in one sentence (who, what, how easy). Do not inflate.

## 2. Finding template
| Field | Content |
|---|---|
| Id | SEC-### (never reused) |
| Title | Plain sentence |
| Severity | with reason |
| Where | file and line, endpoint, config |
| Evidence | command output, request and response (redacted), test |
| Exploit scenario | 2 to 4 sentences, as an attacker would do it |
| Fix | specific change; alternative if costly |
| Owner and date | person and deadline |
| Retest | how it will be proven fixed; result and date |
Keep a one-paragraph summary at the top for non-technical readers: what is safe, what is not, what to do first.

## 3. Pitfalls
1. Auditing only code that the framework "handles"; verifying the setting is actually on.
2. Trusting hidden UI as authorization.
3. Checking tenant scoping on reads but not on updates, deletes, exports, counts or searches.
4. Treating IDs as secrets; guessable or sequential ids are fine only if scoping holds.
5. A 403 that reveals existence of another tenant's object.
6. Secrets removed from the file but still in git history.
7. Dependency audit with no triage; either everything flagged or nothing fixed.
8. Rate limits per IP only, bypassed by many IPs or defeating shared offices.
9. Webhook signatures checked on re-serialized JSON, not the raw body.
10. Logs and analytics capturing tokens, reset links or personal data.
11. Admin impersonation without audit, or with write power by default.
12. Cloud storage buckets or database ports left open in staging.
13. Treating AI output as safe HTML or as trusted tool arguments.
14. Accepting risk silently; every accepted risk has a name and a date.
15. One-time audit with no re-test after fixes.

## 4. Security test checklist (automated where possible)
Tenant isolation (for each tenant-owned resource type)
- [ ] B reads A's object by id: not found or denied, no data.
- [ ] B lists, searches, counts, exports: none of A's rows or totals.
- [ ] B updates and deletes A's object: denied, A unchanged.
- [ ] B passes A's tenant id in body, query and header: ignored.
- [ ] B downloads A's file via a guessed or old signed link: denied or expired.
- [ ] Cache: after A loads a page, B gets B's content (same route, same key shape).
- [ ] Jobs and webhooks created by A cannot affect B.
Authentication and sessions
- [ ] Wrong password, reset token reuse, expired token, token for another account: rejected.
- [ ] Session invalid after logout and after password change.
- [ ] Rate limit triggers on repeated logins and resets.
Authorization
- [ ] Permission matrix test passes for every role; unauthenticated denied on all protected routes (crawl the route list).
- [ ] Client cannot set role, plan, price or tenant in any payload.
Input
- [ ] Injection strings, oversized bodies, wrong types, unicode tricks are rejected safely.
- [ ] SSRF test: private and metadata addresses and redirect-to-private are blocked.
- [ ] Upload test: wrong type, huge file, path-like names, active content.
Headers and config
- [ ] Response headers asserted in a test for the main app routes.
- [ ] Debug mode off and error pages generic in the production profile.
Supply chain
- [ ] Audit output saved; secret scan passes; lockfile unchanged by install.
AI
- [ ] Injection text in a document cannot make the assistant call a tool or reveal another tenant's data.

## 5. After the audit
- Record accepted risks and deadlines in the decision log; link findings to tests that will prevent return.
- Schedule the next audit: before each major release, on new entry points, and at least yearly (choose with the owner).
- Never publish exploit details of unfixed issues; share findings only with people who need them.

## 6. Limits of this skill
It is a structured review, not a penetration test or certification. Say when an external test is advisable (handling payments or health data, a large enterprise contract, or a high-impact threat model).

## 7. Evidence hygiene
Redact tokens, personal data and real tenant names in the report. Store raw evidence outside the repository if it contains anything sensitive.
