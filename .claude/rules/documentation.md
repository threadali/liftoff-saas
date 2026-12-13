---
description: Product, technical and executive documentation
paths:
  - "docs/**"
  - "product/**"
  - "planning/**"
  - "*.md"
---
# Documentation
- One authoritative place per fact; link instead of copying.
- Write for two readers: a sentence a non-technical stakeholder understands, then the detail.
- Status words have fixed meanings: Planned, In progress, Implemented, Testing, Completed,
  Released, Blocked, Deferred, Deprecated, Removed. Never upgrade a status without evidence.
- Use stable ids and never reuse them: PROD, REQ, FEAT, TASK, FDB, CHG, ADR, TEST, BUG, REL (-###).
- Missing information is written as `Unknown`, never guessed. Date anything time-sensitive.
- Start new docs from `templates/docs/`.
