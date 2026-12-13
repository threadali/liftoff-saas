# Background job tests and pitfalls

## Test list
1. **Idempotency**: run the same job twice; the side effect (email, row, charge, file) happens once.
2. **Crash recovery**: kill the worker after step 2 of 4 (simulate an exception); the retry finishes without duplicating steps 1-2.
3. **Tenant context**: a job for tenant A processes only A's data; run an A job then a B job in the same
   process and assert no A state leaks into B (context cleared).
4. **Wrong tenant id in payload** for a resource that belongs to another tenant: the worker fails safely
   (not found) and does not process it.
5. **Suspended or deleted tenant**: job is cancelled without side effects.
6. **Retry policy**: transient error retries with backoff; permanent error goes to the DLQ without retries;
   max attempts respected; replay command works.
7. **Ordering tolerance**: events A then B and B then A end in the same final state.
8. **Schema version**: an old payload (version N-1) still runs after the code upgrade.
9. **Fairness**: enqueue 1000 jobs for tenant A and 5 for tenant B; B's jobs finish within the promised time.
10. **Scheduler**: two schedulers started at once run the job once; missed window follows the catch-up policy.
11. **Timeout**: a hanging external call is cut off and retried; the job is not run twice concurrently.
12. **Outbox**: a transaction that rolls back emits no job; a committed one emits exactly one.
13. **Cancel**: a running job observes the cancel flag and stops cleanly.
Run these with fake clocks and fake external services; no real email, payment or network.

## Example: idempotency and context test (Python, illustrative)
```python
def test_welcome_email_once(tenant_a, user):
    send_welcome.apply(args=[tenant_a.id, user.id]); send_welcome.apply(args=[tenant_a.id, user.id])
    assert len(mailbox) == 1

def test_context_cleared(tenant_a, tenant_b):
    process_job(job_for(tenant_a)); assert current_tenant_id() is None
    process_job(job_for(tenant_b)); assert touched_tenants() == {tenant_a.id, tenant_b.id}  # each only its own rows
```

## Pitfalls
- Passing whole records in the payload; the data changes before the job runs (use ids and reload).
- A global or thread-local tenant variable not reset between jobs.
- Retrying non-idempotent calls (charging twice, sending twice) because the dedupe key was missing.
- Infinite retries with no DLQ: the queue silently fills.
- Cron on several app servers: the same task runs N times.
- Jobs that call the app's own HTTP API without tenant auth, or with an admin token that bypasses scope.
- Visibility timeout shorter than the job duration, so work is duplicated.
- Enqueue inside a transaction before it commits: the worker runs before the row exists (use after-commit or outbox).
- Blocking the request while "waiting for the job"; return 202 and poll or push instead.
- Unbounded fan-out creating a thundering herd against a third-party API.
- Using the queue as a database (long-lived state in messages): store state in tables.
- Not testing deploy compatibility: new code receives old payloads, old workers receive new payloads.

## Decision shortcuts
- Needs the result in the same request, under a second? Do it inline.
- User waits but it takes seconds to minutes? Job + progress.
- Must happen exactly when something else commits? Outbox.
- Several steps, days, human waits? Workflow.
- Periodic? Scheduler + lock + last-run status.

## Example: crash recovery test (TypeScript, illustrative)
```ts
it('resumes after a crash without duplicating step one', async () => {
  const job = await enqueue('import.run', { tenantId: A, importId });
  failOnceAt('step-3');                       // test hook throws during the third step
  await runWorker(job); await runWorker(job); // first run fails, retry completes
  expect(await rowsCreated(importId)).toBe(EXPECTED);        // not doubled
  expect(await emailsSent(importId)).toBe(1);
});
```

## Review checklist for a new job type
- [ ] Payload has tenant id, schema version, ids only.
- [ ] Idempotency strategy named and tested.
- [ ] Retry class, max attempts, timeout, queue lane chosen.
- [ ] Per-tenant concurrency or rate limit considered.
- [ ] DLQ alert and replay path exist.
- [ ] Metrics and a log line per run.
- [ ] Documented owner and what a human does when it fails.

## Local development
Run the worker in the same process mode as tests (inline execution) for quick feedback, but keep one test
suite that uses the real queue driver to catch serialisation problems (payloads that cannot be encoded).
