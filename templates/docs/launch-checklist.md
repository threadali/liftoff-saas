# Launch checklist

Tick only with evidence (link or command output).

## Security
- [ ] No secrets in repo or history (`kit secrets --history`)
- [ ] Tenant isolation enforced in data layer + cross-tenant tests green
- [ ] Authz matrix tested; admin console behind staff auth + MFA
- [ ] Security audit criticals/highs fixed; threat model current
- [ ] Rate limits on auth, signup, costly and AI endpoints

## Billing
- [ ] Live-mode keys only in production secrets; webhooks verified on raw body
- [ ] Every subscription state tested; reconciliation job running
- [ ] Taxes / invoices configured for target regions

## Reliability
- [ ] Health checks, uptime monitor, error tracking, alerts with runbooks
- [ ] Backups encrypted and a restore tested (date: )
- [ ] Rollback tested on staging (date: )

## Product and legal
- [ ] Terms, privacy policy, cookie consent, DPA/subprocessors (if B2B)
- [ ] Data export and account deletion work end to end
- [ ] Transactional email domain authenticated (SPF/DKIM/DMARC)
- [ ] Analytics: activation event and revenue metrics tracked

## Go / no-go
| Owner | Decision | Date |
|---|---|---|
