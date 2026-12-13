---
name: release-docs
description: Prepare releases and keep documentation true - changelog, release notes for users, executive status report, roadmap and feature status updates, version tagging. Use before a release, at sprint end, or when stakeholders need a progress update.
---
# Release & docs

1. Collect what actually shipped: merged PRs since last tag (`git log <last-tag>..HEAD`), with
   FEAT/BUG/CHG ids. Only what is merged and verified counts.
2. `CHANGELOG.md` (Keep a Changelog style: Added/Changed/Deprecated/Removed/Fixed/Security).
3. User release notes (`templates/docs/release-notes.md`): plain language, benefits first, any action
   required, deprecations with dates.
4. Executive status (`product/05-progress/status-report.md`): one-paragraph summary, done / next / blocked,
   risks, decisions needed. Every status backed by evidence (PR, test run, deploy). Unknown stays Unknown.
5. Update feature statuses, roadmap, `project.yml → status` if the phase changed.
6. First production launch: work through `releases/launch-checklist.md` (scaffold `releases`),
   ticking items only with evidence; summarize go / no-go.
7. Release checklist: CI green, migrations reviewed, rollback ready, flags set, monitoring watched,
   support informed. Tag version (semver) — tagging/pushing is done by the human or CI.
