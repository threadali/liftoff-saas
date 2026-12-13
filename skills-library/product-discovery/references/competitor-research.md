# Competitor and alternative research

Read at step 3. Purpose: understand the landscape in your own words, find a gap, avoid copying.
Everything here that names a market fact must be looked up live; cite as
"verify live, as of <date>, source <url>".

## What counts as a competitor
1. Direct: same customer, same job (another SaaS).
2. Indirect: same job, different shape (agency, consultant, template pack, in-house script).
3. Substitute: spreadsheet, email, paper, or doing nothing.
4. Platform risk: a suite or platform the customer already pays for that could add the feature.
Most failed ideas lose to 3 or 4, so research them first.

## Research sources (look up, do not recall)
- Their pricing page and changelog (shows direction and packaging).
- Public review sites and community threads (complaints and missing features).
- Job postings (what they invest in), app marketplaces and integration lists.
- Search results for the problem in the customer's own words.
Save each source with the date you read it. If a page cannot be fetched, say so; do not guess.

## Comparison table (fill with dated facts only)
| Rival | Target customer | Pricing model | Free tier / trial | Strength | Weakness (cited) | Source + date |
|---|---|---|---|---|---|---|
Keep to 5-8 rows. Use `Unknown` for blanks.

## Finding the gap
- Customer segment they ignore (too small, too regulated, wrong language, wrong region).
- Job they do badly (read the complaint threads for repeated phrases).
- Pricing shape mismatch (per-seat vs usage vs flat).
- Trust or safety angle (data isolation, export, self-host, compliance).
- Time to value (they need weeks of setup; you need minutes).
A gap is only real if a customer you interviewed confirms it matters.

## Positioning sentence (test it aloud)
"For <ICP> who <struggle>, <product> is a <category> that <benefit>. Unlike <alternative>, it <difference>."
If the difference is "cheaper" or "AI", look harder.

## Pricing research
- Note the pricing metric rivals use (seat, usage, feature tier, flat) and the free-to-paid gap.
- Decide your hypothesis side by side:
| Model | Good for | Risk |
|---|---|---|
| Per seat | Collaboration tools | Customers share logins |
| Usage-based | Variable cost to you (AI, email, storage) | Bill shock, forecasting |
| Tiered flat | Simple buying | Awkward upgrade lines |
| Hybrid (base + usage) | Cost-linked and predictable | More to explain |
Record as a hypothesis in `product/02-strategy/pricing.md`; billing implementation belongs to `billing-subscriptions`.

## Pitfalls
- Copying wording, layouts or feature lists; summarise and differentiate instead.
- Trusting third-party "top 10" posts as sources; go to primary pages.
- Stale facts: pricing changes often. Always date.
- Ignoring distribution: a better product with no channel loses.
- Reading only the rival's marketing; read their complaints too.

## Checklist
- [ ] Direct, indirect, substitute and platform risks all covered.
- [ ] Every row has a source and date, or `Unknown`.
- [ ] One positioning sentence and one named gap, confirmed by a customer conversation.
- [ ] Pricing hypothesis recorded with the metric chosen and why.

## Worked example of a gap statement (illustrative)
"Rival tools target teams of 50+ and need weeks of setup (source, date). Interviewees with 3-10
staff said setup time was the reason they kept a spreadsheet (5 of 8). Our gap: five-minute
setup for small teams, with exports so they are never locked in."
Notice: the gap names a segment, a measurable pain, and where the evidence came from.

## Substitute analysis questions
- What does the customer do at the exact moment of the problem?
- What does the substitute cost in time, errors and money per month?
- What would make them stop using it (trigger events: audit, hiring, growth, a mistake)?
- What do they lose by switching (history, habits, integrations)? Plan an import path early.

## Platform-risk check
- Does a big platform they already use offer a "good enough" version? Note its release notes (dated).
- Is your product a feature or a product? A feature survives only with a niche, data advantage or workflow depth.
- Are you dependent on one API owner who could change terms? Record it as a risk.

## Reporting format
End the research with five lines: top three rivals, the substitute that matters most, the gap,
the risk, and what you could not verify. Keep the full table in an appendix of the brief.
