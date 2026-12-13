# Writing requirements

Read at step 4. Short, testable, one behaviour per line.

## Shape of a requirement
```
REQ-014  Invite a teammate                              Priority: Must   Status: Planned
Story:   As a tenant admin, I want to invite a teammate by email so they can join my workspace.
Criteria:
  1. Given I am an admin, when I submit a valid email, then an invitation is created and sent once.
  2. Given I am a member (not admin), when I open the invite screen, then I see a "no permission" state.
  3. Given the email already belongs to a member of my workspace, then I see a clear message and no duplicate invite.
  4. Given an invite older than 7 days, when it is used, then it is rejected and I can request a new one.
  5. Given a user from another workspace, when they try to view or reuse my invite id, then access is denied
     and nothing about my workspace is revealed.
Notes:   Email delivery is a stand-in until `notifications` is chosen.
```
Criterion 5 is the cross-tenant negative; include one on every tenant-owned requirement.

## Wording rules
- One verb, one actor, one outcome. "and" in a title usually means two requirements.
- Use "shall" or plain imperative; avoid "should be able to", "easy", "fast", "modern", "intuitive".
- State the number: "within 2 seconds at p95 for 10,000 rows" rather than "quickly".
- Name the data: which fields, which limits, which formats.
- Write failure paths: invalid input, no permission, dependency down, limit reached, empty state.
- Time and money: say the time zone rule; money is an integer in minor units plus currency code.

## Good and bad (pairs)
| Weak | Better |
|---|---|
| Users can manage their team | Admins can invite, change the role of, and remove members (3 requirements) |
| The page loads fast | The projects list renders in under 1.5 s at p95 with 500 projects |
| Secure login | Passwords stored with a slow hash; lock for 15 min after 10 failures; MFA optional for members, required for admins |
| Support can help customers | Support staff can view a tenant read-only for 30 minutes after entering a reason; all views are logged |

## Splitting large requirements
Split by: workflow step, role, data variation, rule variation, happy vs exception path, interface (UI vs API).
Keep the smallest slice that still delivers value; later slices become new REQ ids. Never reuse an id.

## Choosing a format side by side
| Format | Use when | Trade-off |
|---|---|---|
| Given/When/Then | Behaviour with states and roles | Wordy for simple rules |
| Rule table (condition -> result) | Pricing, limits, permissions | Hard to show sequence |
| Flowchart | Multi-step journeys | Needs a legend for errors |
| Plain checklist | Small UI behaviours | Easy to leave ambiguous |
Mix them, but each REQ keeps at least one testable criterion.

## Example mappings to code (illustrative, labelled)
Example A (TypeScript test names): `it("rejects invite reuse from another workspace")`.
Example B (Python): `def test_member_cannot_invite(client_member): ...`.
Example C (Ruby): `it "shows a no-permission state to members"`.
Test names echo the criteria text, so traceability can be checked by search.

## Status and ids
Use repo status words: Planned, In progress, Implemented, Testing, Completed, Released, Blocked,
Deferred, Deprecated, Removed. Do not upgrade status without evidence. Ids are stable and never reused.

## Pitfalls
- Requirements that describe the solution ("use a dropdown") instead of the need.
- Hidden requirements in prose paragraphs; pull them into numbered lines.
- Missing empty/error states; builders then invent them differently on each screen.
- Gold-plating the MVP: every "Could" quietly becoming "Must".
- Letting acceptance criteria drift from tests: tests are the executable copy.

## Review checklist
- [ ] Each REQ is one behaviour, with an id, a priority and a status.
- [ ] At least one failure criterion per REQ; one cross-tenant criterion per tenant-owned REQ.
- [ ] No unmeasured adjectives.
- [ ] Money, time zones, limits and units are specified.
- [ ] A new teammate could write the tests from this page alone.

## Requirement smells (quick scan)
- Passive voice hiding the actor ("the report is generated").
- "etc.", "and so on", "as needed", "where appropriate".
- Two numbers that conflict across sections.
- A criterion that cannot fail.
When found, rewrite or move to Open questions.
