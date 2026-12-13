# Changelog and versioning

## Changelog format
One `CHANGELOG.md`, newest first, one section per released version with a date. Group entries:
Added, Changed, Deprecated, Removed, Fixed, Security. Keep an "Unreleased" section at the top while
work merges. Entry style: user-visible effect in one line, id at the end.
```
## [1.4.0] - 2026-12-13
### Added
- Team admins can export the member list as a spreadsheet (FEAT-042)
### Fixed
- Invites sent to uppercase email addresses now arrive (BUG-017)
```
## Where entries come from
| Source | Pros | Cons |
|---|---|---|
| Hand-written per PR (a line in the PR template) | best wording | needs discipline |
| Generated from conventional commit prefixes | automatic | wording is for engineers; needs edit |
| Generated from PR titles and labels | decent | labels must be right |
| Written at release time from merged ids | accurate | last-minute work |
Recommendation: PR template asks for a user-facing line and a label (feature, fix, security,
breaking); the release step collects, edits and checks them against `git log`.

## Choosing the version (semantic versioning)
| Change | Bump |
|---|---|
| Breaking API/behaviour or removal | major |
| New backwards-compatible feature | minor |
| Bug fix only | patch |
Hosted SaaS often has one web app that changes continuously; versions then matter mainly for the
public API, SDKs, self-hosted builds and audit trails. Use dates plus ids for the web UI if you
prefer; keep semver for anything others integrate against. Pre-release tags (`-rc.1`) for staging
candidates.

## Public API versions
- Version in the path or a header; support the previous major for a stated period.
- Publish an API changelog separately from product release notes; link both.
- Additive changes (new optional field) are not breaking; removing or retyping a field is.

## Deriving the list of shipped work
1. `git log <last-tag>..HEAD --merges --oneline` (or squash commits), 2. map each to an id,
3. confirm deployed to the target environment, 4. drop anything reverted or flag-off, 5. note flags
that ship dark (not user-visible yet; leave them out of customer notes).

## Example A: manual release (illustrative)
```bash
git log v1.3.0..HEAD --oneline   # collect
# edit CHANGELOG.md, then a human tags: git tag v1.4.0
```
## Example B: tool-assisted
A release tool or CI job drafts the changelog from labelled PRs and opens a PR with it; a human edits
and merges; tagging happens in CI. Choose the tool for your ecosystem (verify live, as of
2026-12-13).
## Example C: monorepo
Per-package changelogs and versions; root notes summarise customer-visible changes only.

## Security entries
Describe the effect and the fixed version, not the exploit details, until customers have had time to
update (hosted: after the fix is live). Credit reporters when they agree. Link a security advisory
page for serious issues.

## Pitfalls
- Changelog generated from commit messages like "fix stuff".
- Listing work that merged behind a flag as shipped.
- Changing a published version's notes silently; add a correction note instead.
- Version bumps that ignore behaviour changes.
- Tagging before CI is green.

## Test checklist
- [ ] Each entry has an id and the id exists.
- [ ] Count of PRs since last tag equals entries plus intentionally omitted items (listed).
- [ ] No entry mentions unreleased or flag-off features.
- [ ] Breaking changes appear under Changed or Removed and are flagged in the notes.
- [ ] Tenant-specific work (custom for one customer) is not named in public notes.
- [ ] Tag matches the commit that was deployed.
