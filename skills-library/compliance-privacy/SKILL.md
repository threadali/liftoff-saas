---
name: compliance-privacy
description: Build privacy and compliance into a SaaS - data inventory, retention, user/tenant data export and deletion, consent, subprocessors, DPA, backups and disaster recovery, readiness for common audits. Use when handling personal data, selling to businesses, or preparing for a security questionnaire.
---
# Compliance & privacy

Not legal advice — flag where a lawyer is needed.
1. Find which regimes apply now (regions, industry, customer contracts) by asking and researching
   current requirements with dates. Don't assume one regime.
2. Data inventory: each personal data field → purpose, legal basis, where stored (incl. backups,
   logs, analytics, AI providers), retention, who can access. `docs/05-security/data-protection.md`.
3. Rights flows: export (machine-readable, per user and per tenant), deletion with propagation to
   files, search indexes, caches, analytics, backups-by-expiry; verified requests; audit-logged.
4. Retention jobs that actually delete; soft-deleted data purged on schedule.
5. Subprocessor list, DPA template, data residency options if promised.
6. Backups: encrypted, tested restores (record date and duration), RPO/RTO targets;
   `disaster-recovery/` module.
7. Controls evidence for audits: access reviews, change management (PRs), incident process, vendor reviews.
