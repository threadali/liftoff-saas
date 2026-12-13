---
name: content-writing
description: Write and review user-facing copy so it sounds like a person and the product, not a template. Covers UI microcopy, error and empty states, emails, landing and pricing pages, docs, blog posts, release notes, push notifications and any AI-generated text shown to users. Use whenever words will reach a customer.
---
# Content writing

Principle: every sentence that reaches a customer should tell them something true and specific, in the voice of this product. Generic polish reads as machine output and costs trust.

## Procedure
1. **Find the voice.** Read `project.yml` (`voice:` if present) and any `docs/` voice notes. If none exist, propose a three-line voice (who speaks, to whom, how formal) using `references/voice-guide.md`, show it, and record it once confirmed.
2. **Know the reader and the one job.** Who reads this, where, in what mood, and what should they do next. One message per piece.
3. **Draft plainly.** Short words, concrete nouns, real numbers, active verbs. Lead with what the reader gets or must do. Mix sentence lengths the way a person talks.
4. **Cut the tells.** Scan against `references/slop-patterns.md` and replace each hit with the plain version. Do not swap one tell for a cousin of it.
5. **Check the facts.** Every claim, price, limit and date must match the product or the spec. Remove any claim you cannot back.
6. **Run the checklist.** `references/checklist.md` is the last pass before anything ships.

## By surface
- **Microcopy and errors.** Say what happened, why if known, and the next step. No blame, no jargon, no exclamation marks on failures.
- **Empty states.** Say what belongs here and give one action to fill it.
- **Emails.** Subject says the point. First line gives the reason for the email. One call to action.
- **Landing and pricing.** Name the customer's outcome, show proof, state the price and the limits without hiding them.
- **Docs.** Task first, then reference. Imperative verbs, one step per line, copyable commands.
- **Blog and release notes.** Open with the finding or the change. Say who is affected and what to do.
- **Notifications.** Under ten words when possible, with the thing that changed.
- **AI-generated text.** Put the voice and the banned patterns in the prompt file, and run `references/checklist.md` (or a small lint built from `references/slop-patterns.md`) on the output before it is shown.

## Hard rules for generated copy
- No em dashes, en dashes or spaced hyphens used as punctuation. Use a full stop or a comma.
- No colon-led reveals, no semicolons in marketing or UI text.
- No "not X, but Y" framing, no triplet lists by habit, no bold-lead bullet formula.
- No hype or filler words (see `references/slop-patterns.md`), no emoji bullets.
- Prefer the project's own words for its features. Never invent testimonials, numbers or customer names.

## Questions to ask the user (max 3 if you must stop)
- Who is the reader and what should they do after reading? (changes tone and call to action; default: the main customer, one clear next step)
- Is there an existing voice or sample copy you like? (changes the voice guide; default: plain, warm, direct)
- Any words we must use or avoid, such as legal lines or brand terms? (changes the banned list; default: none)

## Done when
- The voice is written down and the copy matches it.
- The checklist passes and no listed tell remains.
- Claims, prices and limits match the product.
- A stranger could say what to do next after one read.

## Load more
- `references/slop-patterns.md` for the tells and their plain replacements.
- `references/voice-guide.md` for defining a product voice.
- `references/before-after.md` for worked rewrites across surfaces.
- `references/checklist.md` for the final pass.
