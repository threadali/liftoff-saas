---
name: requirements-prd
description: Write a lean PRD with numbered requirements (REQ-###), user stories, Given/When/Then acceptance criteria, non-functional requirements (tenancy, security, performance, privacy, accessibility), user flows and an MVP cut, traceable to features and tests. Use after discovery or when a feature needs a spec.
---
# Requirements / PRD

Goal: a spec a builder and a tester can both use, short enough that people read it.

## Procedure
1. **Inputs** - read the product brief and `project.yml`. Ask only what blocks a requirement.
2. **Goals and non-goals** - three goals at most, each measurable. Copy non-goals from the brief.
3. **Personas and roles** - include tenant admin, member, billing owner, internal support, and
   "other tenant" (the attacker in isolation tests). Decision point: if roles are unknown, default to
   owner / admin / member and record it; detail goes to `access-control`.
4. **Functional requirements** - `REQ-###`, one behaviour each, with a user story and Given/When/Then
   criteria. Use `references/writing-requirements.md` for wording and splitting rules.
5. **Non-functional requirements** - pick from `references/nfr-checklist.md`; give each a number
   or write `Unknown - to measure`. Never leave "fast" or "secure" unquantified.
6. **User flows** - one Mermaid flowchart per core journey (signup to activation, invite, upgrade,
   cancel, the main value action) with error, empty and no-permission branches ->
   `product/04-ux/user-flows.md`. Patterns in `references/flows-and-traceability.md`.
7. **MVP cut** - Must / Should / Could / Won't for this release. Decision point: if Must exceeds
   what one person can ship in about 6 weeks, cut or split into releases.
8. **Traceability** - table REQ -> FEAT -> TEST (TEST ids filled later by `test-strategy`).
9. **Review pass** - contradictions, duplicates, untestable lines, hidden assumptions; put open
   questions at the top, not buried.

## Questions to ask the user (max 3 if you must stop)
- Who can see or change what inside one customer account? (changes roles; default: owner/admin/member)
- Is there a hard date or customer promise? (changes the cut; default: none, cut by value)
- Any regulated data (health, children, payments)? (changes NFRs; default: no, flagged for `compliance-privacy`)

## Done when
- `docs/01-requirements/prd.md` exists, every REQ has at least two criteria including one failure path.
- Every tenant-owned REQ states its isolation expectation (see NFR checklist).
- Every NFR has a number or an explicit `Unknown` with an owner.
- Flows file exists with error, empty and no-permission branches.
- Traceability table has no REQ without a FEAT or an explicit "Won't".

## Load more
- `references/writing-requirements.md` - requirement wording, story format, acceptance criteria, splitting, anti-patterns.
- `references/nfr-checklist.md` - quantified non-functional requirements with side-by-side targets and test hints.
- `references/flows-and-traceability.md` - Mermaid flow patterns, traceability table, prioritisation methods, change handling.

Feature specs later use `templates/docs/feature-spec.md`; changes to approved scope use `templates/docs/change-request.md`.
