# Many tenants, rollback and runbooks

## Which migration model fits which tenancy
| Tenancy model | Migration run | Complexity |
|---|---|---|
| Pooled | Once for everyone | Lowest |
| Schema-per-tenant | Once per schema, per tenant version tracked | Medium to high |
| Database-per-tenant | Once per database; connection fan-out | High |
| Hybrid | Pooled once plus silos individually | High |
Compare in `tenancy-architect`; the migration cost per tenant is part of the model decision.

## Tenant-fleet runner (design)
```
migration_state(tenant_id, target_version, current_version, status, last_error, started_at, finished_at)
```
1. Plan: list tenants needing version N, ordered (internal and small first, big and strategic last).
2. Run with bounded concurrency (for example 5 tenants at once) so the control plane and the databases are not overloaded.
3. Per tenant: take a lock, apply the migration in a transaction where the engine allows, record the
   version in the same transaction, release.
4. On failure: mark the tenant `failed` with the error, continue with the others, alert, and let the
   application tolerate version N-1 for that tenant (feature flag or version-aware code path) until fixed.
5. Report: how many done, failed, pending; retries are safe because each step is idempotent.
6. New tenants are created from the latest schema, not by replaying history, and are tested against it.
```ts
// TypeScript, illustrative loop
for (const t of await pendingTenants(target)) {
  await limiter.run(async () => {
    try { await withTenantConnection(t, (db) => applyMigration(db, target)); await mark(t, 'done'); }
    catch (e) { await mark(t, 'failed', String(e)); alertOps(t, e); }
  });
}
```
The runner is a job with a visible status page for ops; never a manual loop in a terminal without logging.

## Application compatibility across versions
The code must run when some tenants are at N and others at N-1 during a rollout. Rules: expand
migrations apply to everyone before code that needs them; contract migrations only after every tenant is at
N and code no longer reads the old shape; keep a minimum supported schema version in code and refuse
tenants below it with a clear error rather than corrupt data.

## Rollback and restore
| Situation | Response |
|---|---|
| Migration failed before commit | Transaction rolled back; fix and rerun |
| Expand step caused trouble | Drop the new column/index (safe because old code ignores it) |
| Backfill wrong | Stop, restore from the saved source column (kept until contract), correct the logic, rerun |
| Contract step regretted | Restore from the snapshot taken before the drop; this is why contract is a separate, late release |
| Whole release rolled back | Previous code works with the schema because every change was expand-compatible |
Rollback must cover data and schema compatibility, not only code (`feature-preservation` rule).
Prefer "roll forward with a fix" for contract changes; rehearse the restore path anyway.

## Approval and runbook template
```
Change: <id/title>        Owner: <name>        Window: <date/time>
Risk: low | medium | high       Estimated duration/lock: <from rehearsal>
Backup/snapshot taken: <id, verified restore on <date>>
Pre-checks: replica lag < N s, disk free > X, no other migrations running, flags set
Steps: 1... 2... 3...
Verification: queries and expected results
Stop conditions: lock wait > N s, error rate > X, replica lag > Y -> run <stop command>
Rollback: <exact steps>
After: dictionary/ERD updated, ticket closed, contract step scheduled for <release>
```
Destructive or long-locking changes: this document is the approval request; wait for a yes.

## Staging and CI
- CI applies all migrations from empty to latest and from the previous release's schema to latest.
- CI runs the tenant negative tests after migration (policies and keys intact).
- A check fails the build if an applied migration file was modified.
- Staging gets the same runner and a copy of the previous production schema shape.
- Linting tools for dangerous operations exist for several engines: look for a maintained one (verify live).

## Test checklist
1. Fresh database reaches the latest schema via migrations alone.
2. Previous app build passes its smoke test against the new schema.
3. New app build passes against the old schema for the expand phase.
4. Backfill interrupted mid-run resumes and finishes with identical results.
5. Two runners started at once do not double-apply (locking works).
6. A failed tenant does not block others and is retried successfully.
7. Cross-tenant tests pass after the migration.
8. Rollback steps executed in staging succeed.

## Pitfalls
- Long-running transaction holding a lock while the app queues up behind it.
- Migrations that depend on current application code or data that may be absent in other environments.
- Different migration order on different branches: resolve ordering before merge, never edit applied files.
- Forgetting search indexes, caches, exports and BI queries that read the old column.
- Enum, check or trigger changes bypassed by bulk operations.
