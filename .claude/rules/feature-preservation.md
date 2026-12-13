---
description: Protect existing behaviour during changes, refactors and redesigns
paths:
  - "src/**"
  - "app/**"
  - "apps/**"
  - "packages/**"
  - "lib/**"
---
# Feature preservation
- Before changing shared code, list the features and callers it affects.
- Treat existing behaviour as intentional until proven otherwise.
- Do not remove, rename or silently change a user-visible feature, API field or default
  without approval. Deprecate first; record it.
- Put risky changes behind a flag or a parallel path; keep the old path until verified.
- Run regression checks for every affected feature, not only the new one.
- Rollback plans cover data and schema compatibility, not only code.
