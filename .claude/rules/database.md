---
description: Schema, migrations and data access
paths:
  - "**/migrations/**"
  - "**/migrate/**"
  - "**/schema*"
  - "**/schema/**"
  - "**/*.sql"
  - "**/seeds/**"
  - "**/models/**"
  - "**/entities/**"
  - "database/**"
---
# Database
- Every schema change is a versioned migration in git. Never edit an applied migration.
- Use expand → migrate → contract for anything that renames, drops or changes types, so the
  previous app release keeps working (rollback safety).
- Destructive or long-locking migrations: write the plan and rollback, ask for approval.
- Index foreign keys and the columns you filter/sort by; include the tenant key first where
  tenant-scoped. Check the query plan for new hot queries.
- No business logic that depends on a store-specific feature unless the ADR accepted that lock-in.
- Seeds and fixtures contain fake data only. Never copy production data to dev.
- Update `database/dictionaries/` (if scaffolded) when tables, enums or statuses change.
