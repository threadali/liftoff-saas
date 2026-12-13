# Final pass for any copy

Run this on anything a customer will read, including AI-generated text, before it ships.

## Meaning
- [ ] One reader and one next step are clear.
- [ ] The first sentence carries the point.
- [ ] Every claim, price, limit and date matches the product.
- [ ] No invented testimonials, numbers or names.
- [ ] Nothing is said twice in different words.

## Voice
- [ ] Matches the product voice in `project.yml` or `docs/`.
- [ ] One word per concept, the same as the UI.
- [ ] Reads aloud like a person talking, with mixed sentence lengths.

## Tells (see `slop-patterns.md`)
- [ ] No em dashes, en dashes or spaced hyphens used as punctuation.
- [ ] No colon-led reveals and no semicolons in UI or marketing text.
- [ ] No "not X, but Y" framing.
- [ ] No automatic lists of three, no bold-lead bullet formula, no emoji bullets.
- [ ] No hype or filler words, no "In today's..." openers.
- [ ] No hedging unless the uncertainty is real and named.

## Surface
- [ ] Error text says what happened and the next step.
- [ ] Buttons name the action ("Send invoice", not "Submit").
- [ ] Email subject states the point and the preview text adds to it.
- [ ] Accessible: meaningful link text, alt text that describes, no meaning carried by emoji alone.

## Programmatic check for generated text
Run a small script over the output that flags the dash characters and the word list in `slop-patterns.md`. Regenerate or hold for review on any hit.
