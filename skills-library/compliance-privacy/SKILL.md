---
name: compliance-privacy
description: Build privacy and compliance into a SaaS - data inventory, retention, user and tenant data export and deletion, consent, subprocessors, DPA, security questionnaires, backups and disaster recovery, audit readiness. Use when handling personal data, selling to businesses, preparing for a questionnaire or an audit, or entering a new region.
---
# Compliance & privacy

Not legal advice. Flag every point where a lawyer is needed, and say so in the output.
Laws and certification rules change: anything regulatory is "verify live, as of <date>, source <url>".

## Procedure
1. **Ask (default first):**
   - Which countries are your customers and their users in? (default: list from the brief; assume
     the strictest region you serve applies to everyone)
   - Do you sell to businesses, individuals or both? (default: businesses; expect a security
     questionnaire and a data processing agreement request)
   - Will you handle sensitive data: health, children, payments, government ids? (default: no; if yes, stop and
     get a specialist)
   - Do any customers promise data must stay in one region? (default: no, but record the answer)
2. Find which regimes apply now by asking and researching current requirements with dates and
   sources. Never assume one regime covers you. Summarise in `docs/05-security/compliance-scope.md`.
3. **Data inventory** (`docs/05-security/data-protection.md`): every personal data field, purpose,
   legal basis, where it lives (database, files, logs, analytics, backups, AI providers, support
   tools), retention, who can access, whether it leaves the region. Method in `references/data-inventory-and-retention.md`.
4. **Rights flows:** export (machine-readable, per user and per tenant), correction, deletion with
   propagation to files, search indexes, caches, analytics, queues and backups (by expiry). Requests
   are identity-verified, time-tracked and audit-logged. See `references/rights-requests-and-consent.md`.
5. **Retention jobs** that actually delete; soft-deleted data purged on schedule; prove it with a test.
6. **Consent and notices:** privacy policy that matches reality, cookie/consent handling where
   required, marketing opt-in separate from service emails, AI provider disclosure (`ai-features`).
7. **Vendors:** subprocessor list, DPA template, vendor review notes, data residency options if promised.
8. **Backups and recovery:** encrypted; restore tested (record date and duration); RPO and RTO targets
   agreed with the owner; `disaster-recovery/`. Deleted data ages out of backups on a stated schedule.
9. **Audit readiness:** evidence folder and questionnaire answers kept current. Method and common
   frameworks in `references/audit-readiness-and-questionnaires.md`.
10. Hand open legal questions to the owner as a short list with the recommended default.

## Done when
- Every personal data field in the schema appears in the inventory (diff the schema against it).
- A real export and a real deletion were run for a test user and a test tenant; searches, caches,
  files and analytics hold nothing afterwards; the audit log shows both.
- Tenant B's admin cannot request, download or delete tenant A's data (negative tests pass).
- Retention job ran in staging and removed expired fake records.
- Restore drill logged with date and duration; RPO/RTO written down.
- Subprocessor list and privacy notice match what the code actually sends where.

## Load more
- `references/data-inventory-and-retention.md` - inventory table, classification, retention schedule, purge patterns.
- `references/rights-requests-and-consent.md` - export/delete/correct flows, consent, tenant offboarding, stack examples.
- `references/audit-readiness-and-questionnaires.md` - evidence, frameworks overview, questionnaire answers, vendor DPAs, breach response.
