---
name: product-discovery
description: Turn a SaaS idea into a short product brief with a PROCEED / PIVOT / KILL verdict - problem, customer, value, competitors, pricing hypothesis, success metrics, riskiest assumptions and cheap tests. Use at project start, before committing build time, or when scope or audience is unclear.
---
# Product discovery

Goal: decide whether this is worth building, and write down just enough to start. Never invent
market sizes, customer counts or competitor facts; write `Unknown` or cite with a date.

## Procedure
1. **Ask in one batch** (skip what is already known; offer "not sure, you decide"):
   - Who has the problem, and how do they cope today? (default: ask for one real example person)
   - Who pays and who uses? (default: assume they differ until shown otherwise)
   - Why now, and what is the one outcome v1 must deliver? (default: the single most painful step)
   - What is explicitly out of scope? (default: everything not needed for that one outcome)
   - Rough price idea and how success is measured in 90 days. (default: 10 paying pilot customers)
2. **Evidence check** - read `references/validation-playbook.md`. List what proof exists
   (conversations, pre-orders, waitlist, competitor revenue signals) versus opinion. Label each.
3. **Competitors and alternatives** - read `references/competitor-research.md`. Include the
   non-obvious rival: spreadsheets, email, an agency, doing nothing. Every fact gets a date and a URL.
4. **Choose the customer** - one primary ICP, not three. Decision point: if two segments tie,
   pick the one reachable by a channel you can name today.
5. **Write the brief** from `templates/docs/product-brief.md`: plain summary a non-technical reader
   understands, problem, ICP, value proposition, scope / non-goals, pricing hypothesis, metrics,
   riskiest assumptions each with a cheap test (see `references/assumption-tests.md`).
6. **Verdict** - PROCEED, PIVOT (name the better angle) or KILL, with evidence for and against.
   KILL is a legitimate, money-saving result. The user decides; record the decision as an ADR.
7. **Hand off** - open questions at the top of the brief; next skill is `requirements-prd`
   (and `stack-selector` only after PROCEED).

## Questions to ask the user (max 3 if you must stop)
- Do you have any customer who said they would pay? (changes verdict weight; default: treat as none)
- Is this a side project or a business you must live from? (changes risk appetite; default: side project)
- Who is the first customer you could call tomorrow? (changes ICP choice; default: pick from your network)

## Done when
- Brief exists at `product/01-overview/product-brief.md` (scaffold the `product` module if missing).
- Each assumption has an owner-visible test and a pass/fail threshold written before testing.
- Verdict recorded with evidence; every unknown marked `Unknown`; every external fact dated and linked.
- A non-technical reader can say what is built, for whom, and why it might fail.

## Load more
- `references/validation-playbook.md` - ways to test demand cheaply, evidence strength, kill criteria.
- `references/competitor-research.md` - how to research and compare rivals without copying; gap tables.
- `references/assumption-tests.md` - turning risks into experiments; pricing and positioning tests; pitfalls.
