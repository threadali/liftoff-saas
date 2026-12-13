# Audit readiness, questionnaires and breach response

## What business buyers ask for
Security questionnaire, DPA, subprocessor list, pen-test summary, uptime history, SSO and MFA,
audit log, data residency, backup and recovery statements, incident process, employee access
controls, vulnerability management. Build one reusable answer bank so each questionnaire takes
hours, not days.

## Frameworks overview (decide when a customer or market requires it)
| Framework type | Typical trigger | Effort |
|---|---|---|
| Customer questionnaire only | early sales | low |
| Independent security attestation for service organisations | mid-market and enterprise buyers | months, ongoing evidence |
| International information security management standard | global enterprise, some governments | months, formal audit |
| Privacy law programmes (regional) | personal data of residents | legal plus engineering |
| Sector rules (payments, health, education, public sector) | specific industries | specialist |
Names, versions, costs and timelines change: verify live, as of 2026-12-13, from each body's
official site. Recommendation: do the controls below first; they satisfy most of any framework,
and pursue a formal attestation only when deals depend on it.

## Control set to run from day one
| Area | Evidence to keep |
|---|---|
| Access | list of staff with access, quarterly review, MFA on every admin tool, offboarding checklist |
| Change management | PRs with review, CI results, deploy approvals (`ci-cd-deploy`) |
| Vulnerabilities | dependency audit results, patch times, pen-test report (`security-audit`) |
| Incidents | incident log, reviews, breach procedure |
| Backups | restore drill log |
| Vendors | list, purpose, data shared, DPA status, review date |
| Policies | short written policies: access, passwords, incident, retention, acceptable use |
| People | onboarding/offboarding records, security awareness note |
Keep evidence in `docs/05-security/evidence/` with dates; never store secrets or customer data there.

## Questionnaire answer bank
Keep `docs/05-security/questionnaire-answers.md`: question topic, true current answer, link to
evidence, date last verified, owner. Rules: answer only what is true today; "planned, date" is
allowed; never copy a competitor's or template's claims you cannot back up.

## DPA and subprocessors
- Publish the subprocessor list with name, purpose, location; promise notice before changes.
- DPA template covers roles, instructions, security measures, assistance with rights requests,
  breach notice time, deletion at end, audit rights, transfers. A lawyer reviews the template once.
- Review each vendor: where data goes, retention, training on your data (AI providers), certifications.

## Breach response (draft, rehearse)
1. Detect and contain (rotate keys, revoke sessions, flag off).
2. Assess: what data, which tenants, how many people, is it readable?
3. Decide notification with a lawyer; deadlines are region-specific (verify live, as of 2026-12-13).
4. Notify affected customers with facts, impact, actions taken, contact.
5. Record timeline and fixes; run the incident review (`observability`).

## Example A: evidence folder (illustrative)
```
docs/05-security/evidence/2026-Q4/access-review.md, restore-drill.md, pen-test-summary.md
```
## Example B: automation
A scheduled job lists admin users and dependency audit output into a dated file for review.
## Example C: tenant-facing
A trust page: subprocessors, uptime history, security summary, contact, last pen-test date.

## Pitfalls
- Claiming a certification you do not hold or one that is in progress without saying so.
- Policies nobody follows; keep them short and true.
- Evidence gathered in a panic the week before an audit.
- Sub-processors added by developers without review (new analytics script, new AI API).
- Backup statements without a restore drill.

## Test checklist
- [ ] Add-vendor step exists in the PR checklist; a new outside call without a vendor entry is caught in review.
- [ ] Access review done this quarter; leavers removed.
- [ ] Restore drill within the last 6 months, logged.
- [ ] Questionnaire answers all carry a verified date within 12 months.
- [ ] Tenant admin cannot see another tenant's audit log, export or evidence (negative test).
- [ ] Breach tabletop exercise run once; gaps fixed.
