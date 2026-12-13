---
name: structure-fix
description: Apply an approved structure-audit in small batches - git mv to keep history, repair every relative link after each batch, add a README.md index per docs folder, never delete content, commit per batch and ask before each one. Use after structure-audit when the user approves reorganising an existing project's folders and docs. Source - https://github.com/threadali/claude-code-saas-starter
---
# Structure fix (applies an approved audit)

Precondition: a `structure-audit` report exists in this conversation and the user approved it
(all of it or named rows). If not, run `structure-audit` first. Do only the approved rows.

## Rules
- **Small batches**: one folder or one theme per batch (for example "ADRs", then "feature docs").
- **Ask before each batch**: list the exact `git mv` lines, wait for a yes. "Yes to all" is allowed
  once the user says it.
- **Keep history**: use `git mv`, never copy-and-delete. Start from a clean `git status`; if there is
  uncommitted work, ask the user to commit or stash it first.
- **Never delete content.** Two files that overlap: merge them into the target (keep both texts,
  mark the source of each part), or move the older one to `docs/archive/` with a one-line note on top.
- **Links stay true**: after each batch, find every reference to each old path
  (`grep -rn "<old path>" .` over markdown, config, CI files, skills and rules) and update it.
  The batch is not finished until that grep returns zero.
- **Index per docs folder**: every `docs/NN-*` and `product/NN-*` folder that now holds files gets a
  `README.md` (what is here, one line per file, links relative and working).
- **Commit per batch** with a plain message ("Move ADRs to docs/02-architecture/decisions"). Never push.

## Per batch
1. Show the batch (moves, links to fix, indexes to add).
2. After approval: run the `git mv` lines, then fix links, then add or refresh the indexes.
3. Verify: old-path grep is zero; every relative link in touched files resolves
   (`node scripts/kit.mjs doctor` if present); `git status` shows only renames and link edits.
4. Commit. Report in two lines: what moved, what is next.

## At the end
Re-run the `structure-audit` checks and show the table again; everything approved should now be
**present**. List what was intentionally left alone.
