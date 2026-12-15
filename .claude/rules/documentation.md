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

## Clean-ups (retiring docs, plans, specs, archives)
- A file goes on a clean-up list only after a content check, never because a map, index or
  status line says "superseded". Read it in full and list its decisions, requirements, numbers,
  lists, owner answers and open ideas; for each, name where it now lives. Anything with no
  current home keeps the file (or is moved into its home first, then the file is retired).
- Show the clean-up list with that evidence and ask before removing; removal asks twice and
  prefers a soft delete. Retired files are listed with the command that restores them.
- Moves count as clean-ups: after a move, confirm the content is unchanged apart from links
  and that every link and code reference still resolves.
- After a clean-up, re-check recent earlier clean-ups the same way when asked or when one
  turned out wrong.
