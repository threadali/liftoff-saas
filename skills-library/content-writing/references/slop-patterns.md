# Slop patterns and plain replacements

Treat a hit as a prompt to rewrite the sentence, not to swap a single word.

## Punctuation tells
| Tell | Why it reads as machine copy | Replace with |
|---|---|---|
| Em or en dash joining clauses | Used as all-purpose glue | A full stop, a comma, or two sentences |
| Spaced hyphen " - " as a dash | Same habit in plainer clothes | A full stop or a comma |
| Colon-led reveal ("The result: faster builds") | Staged drumroll | Say it straight: "Builds are faster" |
| Semicolon in UI or marketing text | Formal, slows the read | Two short sentences |
| Exclamation marks on errors or routine states | False cheer | A calm statement |

## Structure tells
| Tell | Replace with |
|---|---|
| "Not X, but Y" or "It's not about X, it's about Y" | State Y and drop X |
| Rule of three in every list and headline | Use the number of items that is true, often two or four |
| Bold-lead bullets ("**Fast.** It is quick.") | A plain sentence, or a bullet that starts with the real noun |
| Every sentence the same length | Mix a three-word sentence with a longer one |
| Rhetorical question then instant answer | Just answer |
| Summary line that repeats the paragraph | Cut it |
| Emoji as bullets or section markers | Plain bullets, or a real icon from the design system |
| Heading that is a slogan | Heading that names the content |

## Word tells
| Avoid | Use |
|---|---|
| delve, dive into, explore | look at, read, try |
| seamless, seamlessly | say what is smooth, such as "no re-entering your card" |
| leverage, utilize | use |
| robust, powerful, cutting-edge, state-of-the-art | the measurable fact |
| streamline, supercharge, unlock, elevate, empower | the concrete outcome |
| revolutionary, game-changing, next-level | delete the claim or prove it |
| holistic, comprehensive, end-to-end (as filler) | name what is covered |
| In today's fast-paced world, In the ever-evolving landscape | start with the point |
| It's worth noting that, It is important to remember | just say the thing |
| plays a crucial role, serves as a testament | say what it does |
| Whether you're a X or a Y | name the one reader |
| Let's dive in, Without further ado | begin |
| Hope this helps, Feel free to reach out | end when you are done, or give a real contact |

## Hedging and filler
Cut "very", "really", "basically", "essentially", "arguably", "perhaps", "may potentially". Keep a hedge only where the uncertainty is real, and say what is uncertain.

## Content tells
- Claims with no number, name or example.
- Invented testimonials, logos or statistics.
- The same benefit repeated in three different words.
- Feature lists that never say who they help.
- Apologies that explain nothing ("Oops, something went wrong").

## Quick lint idea
For AI-generated copy, keep the banned dash characters and the word list above in a small file, and fail the build or hold the message when a match appears. Matches inside code blocks and URLs are fine.
