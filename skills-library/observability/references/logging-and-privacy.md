# Logging and privacy

## Minimal log event (one JSON object per line)
| Field | Notes |
|---|---|
| `ts` | UTC, ISO 8601 |
| `level` | debug, info, warn, error |
| `msg` | short, constant text; put variable data in fields |
| `request_id` | generated at the edge, passed to every downstream call and job |
| `tenant_id` | from the verified session, never from the request body |
| `user_id` | internal id, not email or name |
| `route`, `method`, `status`, `duration_ms` | per request |
| `release` | version or commit, so a spike maps to a deploy |
| `error.kind`, `error.stack` | errors only; scrub values from messages |

## Decision guide: where logs go
| Option | Pros | Cons |
|---|---|---|
| Host's built-in logs | zero setup | short retention, weak search |
| Hosted log service | search, alerts, retention controls | cost grows with volume; data leaves your infra (check region and terms) |
| Self-hosted stack | control, cheap at scale | you operate it |
| Files on server + rotation | simplest for a single box | hard to search across instances |
Recommendation: host logs at first, a hosted service when you have more than one instance or paying
customers. Always ship structured JSON so the choice stays reversible.

## What never goes in logs
Passwords, tokens, API keys, session ids, full card data, government ids, full request/response
bodies, raw emails or names, health or other special-category data, prompts and model outputs
containing customer content (`ai-features`). Log ids and sizes instead.

## Redaction pattern
1. Central logger wrapper; a deny-list of key names (`password`, `token`, `authorization`, `cookie`,
   `secret`, `card`, `email`, `phone`) replaced with `[redacted]` at any depth.
2. Allow-list for request logging: log only chosen headers and params.
3. Error messages built from user input are scrubbed before logging.
4. Tests feed fake secrets through the logger and assert they never appear.

## Example A: Node (illustrative)
```js
const log = pino({ redact: ['req.headers.authorization', '*.password', '*.token', '*.email'] });
app.use((req, res, next) => { req.log = log.child({ request_id: req.id, tenant_id: req.ctx?.tenantId }); next(); });
```
## Example B: Python (illustrative)
```python
structlog.configure(processors=[add_request_context, redact_keys, structlog.processors.JSONRenderer()])
```
## Example C: other stacks
Use the ecosystem's structured logger, add a request-scoped context carrying the ids, and put the
redaction in one processor. Keep the field names above identical across services.

## Retention and rights
- Retention per log class: debug 7 days, application 30 days, security/audit longer per policy.
- Deletion requests: logs hold only pseudonymous ids, so deletion means removing the id mapping;
  document this in the data inventory (`compliance-privacy`).
- Sampling: sample info logs for high-volume routes; never sample errors or security events.

## Tenant awareness
- `tenant_id` on every line lets support filter one customer, but support access to logs is itself
  access to customer data: restrict, audit and document who may query.
- Log cross-tenant denials (permission denied on another tenant's id) as security events.

## Pitfalls
- Logging inside loops floods storage; log the summary.
- Logging the full ORM object leaks columns added later.
- Different field names per service make cross-service search useless.
- Debug level left on in production.
- Clock skew: log UTC and trust the ingest time only as a fallback.
- Logs written before the tenant is resolved lack `tenant_id`; log the pre-auth events with a marker.

## Test checklist
- [ ] Fake secrets and fake emails sent through every endpoint never appear in captured logs.
- [ ] Every request log has request id, tenant id (when authenticated), release.
- [ ] A background job log line carries the tenant id of the job's payload.
- [ ] Tenant A's request with tenant B's id logs a denial event with A's tenant id, no B data.
- [ ] Log level can be raised for one request or tenant without redeploy (optional) and resets itself.
- [ ] Retention setting verified in the log tool, not assumed.
