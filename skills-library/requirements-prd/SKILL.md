---
name: requirements-prd
description: Write a lean PRD with numbered requirements, user stories, acceptance criteria and non-functional requirements (security, performance, tenancy, compliance), traceable to features and tests. Use after discovery or when a feature needs a spec.
---
# Requirements / PRD

1. Inputs: product brief, constraints. Ask only for what blocks a requirement.
2. Structure (`templates/docs/prd.md`):
   - Goals and non-goals.
   - Personas and roles (incl. tenant admin, member, billing owner, internal support).
   - Functional requirements `REQ-###`, each with user story and testable acceptance criteria
     (Given/When/Then).
   - Non-functional: availability target, latency budget, data volume, tenancy isolation,
     security, privacy/compliance, accessibility, localization, browser/device support.
   - MVP cut: Must / Should / Could / Won't (this release).
3. **User flows**: for each core journey (signup → activation, invite, upgrade, cancel, the main
   value action) a short Mermaid flowchart incl. error, empty and no-permission branches →
   `product/04-ux/user-flows.md`.
4. Map REQ → FEAT ids in a traceability table; leave TEST ids for test-strategy.
5. Flag contradictions and open questions at the top, not buried.

Output: `docs/01-requirements/prd.md`. Feature specs later use `templates/docs/feature-spec.md`.
