# Compatibility, deprecation and upgrades

## 1. Compatibility rules for contracts
Safe (usually): add an optional request field; add a response field; add a new endpoint; add an
enum value only if clients are told to ignore unknown values; loosen validation.
Unsafe: remove or rename a field; change a type or unit; change meaning (for example cents to dollars);
tighten validation; change error shapes or status codes; change default sort or page size;
change auth requirements; change webhook payload or signing; reorder export columns.
Treat unknown-client behaviour as unknown: if a field existed, assume someone uses it.

## 2. Side by side: how to ship a breaking change
| Approach | How | Fits | Cost |
|---|---|---|---|
| Versioned API (`/v1`, `/v2` or a date header) | Old and new live together | Public APIs | Two code paths to maintain |
| Additive then deprecate | Add new field, mark old deprecated, remove later | Fields and options | Needs a calendar and reminders |
| Feature flag per tenant | Switch tenants gradually | Behaviour and UI | Flag cleanup duty |
| Parallel run / shadow | New computes, old answers | Calculations | Extra load |
| Big bang with downtime | One cutover | Internal-only changes | Risky; needs rollback plan |
Recommended default: additive then deprecate, with flags for behaviour, versions only for public API.

## 3. Deprecation timeline template
1. Day 0: record `CHG-###`, mark deprecated in docs and API responses (a header or field), tell affected tenants by email and in-app notice with the removal date.
2. Day 0 to removal: log who still uses the old path (per tenant) and contact the heavy users.
3. Reminder at 30 days and 7 days before removal.
4. Removal: behind a flag first, watch errors one week, then delete code and update the preservation registry.
5. Status words follow the documentation rules: Deprecated, then Removed with the date.
Choose the notice period by contract and audience; 90 days is a common default, not a rule.

## 4. Database compatibility (expand, migrate, contract)
1. Expand: add new columns or tables nullable; old app still works.
2. Migrate: backfill in batches; dual-write if needed; verify counts.
3. Switch reads to the new shape behind a flag.
4. Contract: remove the old columns only after the previous release is no longer deployable and a backup exists.
Rollback test: deploy N, migrate, redeploy N-1, run smoke tests. If N-1 breaks, the migration is not safe.

## 5. Dependency upgrade playbook
1. Read the release notes and migration guide, dated; list breaking changes that touch your usage. (Look up live; do not rely on memory of versions.)
2. Upgrade one major version at a time; in its own branch; no feature work mixed in.
3. Run the full suite, the nightly-only suites, a bundle size or startup check, and a manual pass of the main journey.
4. Check licence changes and security advisories on the new version.
5. Watch after deploy: error rate, latency, memory. Keep the lock file to roll back.
6. Framework and runtime end-of-life dates: verify live (as of 2026-12-13) and plan upgrades before support ends.

## 6. Data migrations that change meaning
Examples: splitting a name field, converting currency units, merging plans. Keep the old value
until the new one is verified; report rows that do not map cleanly; get approval for lossy mappings.

## 7. Webhook and event compatibility
Version event payloads; send both shapes during transition if clients parse strictly; keep signing
unchanged; never change ordering guarantees quietly. Provide a replay or test-event tool.

## 8. UI changes
Redesigns change workflows, not only looks. List tasks users complete today and walk each in the new design; keep keyboard shortcuts, deep links and bookmarkable URLs or redirect them; announce major moves.

## 9. Compatibility tests
- Contract snapshot of responses for every public endpoint, failing on any field removal or type change.
- Old-client test: replay recorded requests from the previous release against the new server.
- Webhook payload schema validation against the published schema.
- Migration test with data from the previous schema version.

## 10. Questions to ask before a breaking change
- Who calls this today (tenants, partners, our own mobile app, scripts)? How do we know?
- Can both shapes be served for a while at low cost?
- What is the message to customers, and who sends it?
- What is the date after which support will refuse to help with the old way?

## 11. Example: renaming an API field safely
1. Add `plan_name` next to the existing `tier`; both return the same value; docs mark `tier` deprecated.
2. Add a test asserting both fields are equal for every plan.
3. Log requests that send the old field name in writes, grouped by tenant.
4. After the notice period and a quiet usage log, stop returning `tier` behind a flag; watch a week; delete.

## 12. Example: a framework major upgrade in a multi-tenant app
Besides the general playbook, re-run: tenant resolution middleware tests, row-level policy tests, session and cookie behaviour (defaults often change), background job serialization, and any code that relies on internals of the framework (monkey patches, private APIs).

## 13. Communication snippets (adapt wording)
- In-app: "On <date> we are replacing <old way> with <new way>. Nothing changes until then. Here is how to switch: <link>."
- Email subject: "Action needed by <date>: <thing> is changing". First line says what to do, second says what happens if nothing is done.
