---
name: release-docs
description: Prepare releases and keep documentation true - changelog, user release notes, executive status report, roadmap and feature status updates, versioning, launch checklist, deprecation notices and in-app announcements. Use before a release, at sprint end, at first launch, or when stakeholders need a progress update.
---
# Release & docs

Rules: `.claude/rules/documentation.md` (status words, stable ids, `Unknown`, dated facts).

## Procedure
1. **Ask (default first):**
   - Who reads the updates: customers, investors, the team? (default: customers get release notes;
     the owner gets a one-page status)
   - How often do you release? (default: small and often; a status report every two weeks)
   - Version style? (default: semantic versions, tag per production release)
2. **Collect what shipped:** merged PRs since the last tag (`git log <last-tag>..HEAD`), with
   FEAT/BUG/CHG ids. Only merged and verified work counts. Method in `references/changelog-and-versioning.md`.
3. **`CHANGELOG.md`** (Added, Changed, Deprecated, Removed, Fixed, Security). Written for humans,
   not copied commit messages. Security fixes: describe impact only after customers can patch.
4. **User release notes** (`templates/docs/release-notes.md`): plain language, benefit first, action
   required, deprecations with dates. Choose channels and tone with `references/communication-and-notes.md`.
5. **Executive status** (`product/05-progress/status-report.md`): one-paragraph summary, done, next,
   blocked, risks, decisions needed. Every status is backed by evidence (PR, test run, deploy).
6. **Update the records:** feature statuses, roadmap, change requests (`CHG-###`), data dictionary,
   API docs, `project.yml -> status` when the phase changed. Status words never upgrade without evidence.
7. **Deprecations and breaking changes:** announce early with a date and a migration path; log a
   `CHG`; keep both behaviours until the date (`regression-guard`). See `references/communication-and-notes.md`.
8. **First production launch:** work through `releases/launch-checklist.md` (scaffold `releases`),
   ticking only with evidence; end with a go or no-go summary. Use `references/launch-and-release-checklists.md`.
9. **Release checklist:** CI green, migrations reviewed, rollback ready, flags set, monitoring watched,
   support informed. Tagging and pushing are done by the human or CI, not by you.
10. After release: watch the first hour, record what happened in the release record (`REL-###`).

## Done when
- Every changelog line traces to a merged PR or id; nothing listed that is not merged.
- Release notes were read by someone who did not build the feature and understood them.
- Status report has no status without evidence and no invented number (`Unknown` where unknown).
- Docs links resolve; feature docs and API docs match the shipped behaviour.
- Breaking changes have an announcement date, migration path and a CHG record.
- Launch checklist go/no-go is signed off by the owner (first launch).

## Load more
- `references/changelog-and-versioning.md` - changelog format, semver decisions, deriving notes from git, examples per release tool style.
- `references/communication-and-notes.md` - audience matrix, release notes, in-app announcements, deprecation notices, status report template.
- `references/launch-and-release-checklists.md` - launch checklist, release record, post-release review, rollback communication, test checklist.
