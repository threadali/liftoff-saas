# Accessibility and design review

## Accessibility checklist (WCAG 2.2 AA as the target; verify against the current guidelines)
Structure and semantics
- [ ] One `h1` per page, logical heading order; landmarks (header, nav, main, footer); skip link.
- [ ] Buttons are buttons, links are links; custom widgets follow the ARIA authoring patterns.
- [ ] Tables use header cells and captions; lists are lists; icons that carry meaning have text alternatives; decorative icons are hidden.
Keyboard
- [ ] Every function reachable by keyboard; tab order follows visual order; no keyboard traps.
- [ ] Focus is visible (not removed), at least 3:1 contrast; focus moves into dialogs and returns after.
- [ ] Shortcuts do not clash with assistive technology and can be turned off.
Perception
- [ ] Text contrast 4.5:1 (3:1 large text/UI); verified in both themes and disabled states.
- [ ] Information not conveyed by color alone; error and success have icon plus text.
- [ ] Text can be resized to 200 percent and reflow at narrow widths without loss.
- [ ] Reduced motion respected; no flashing; autoplay can be paused.
Forms and errors
- [ ] Every input has a programmatic label; hints and errors linked via `aria-describedby`; required state exposed.
- [ ] Error summary announced; focus moves to the first error on submit.
- [ ] Autocomplete attributes on common fields; no timeouts without warning.
Dynamic content
- [ ] Toasts and async results announced through live regions; loading states announced.
- [ ] Route changes update the page title and move focus sensibly in single-page apps.
Touch and pointer
- [ ] Targets at least 44x44 px (24 px minimum per guidelines, 44 recommended); no hover-only functionality; drag actions have alternatives.
Content
- [ ] Plain language, specific link text ("Download invoice", not "Click here"), language attribute set.

## How to test (every UI change)
1. Keyboard only through the main flow, including dialogs and menus.
2. Screen reader pass on one flow (a free reader on your OS is enough to catch most problems).
3. Zoom to 200 percent and narrow the window to 320 px.
4. Run an automated checker in the browser or CI for contrast and ARIA errors (verify tool availability); it finds only a portion of issues, so manual passes still matter.
5. Toggle reduced motion and high-contrast/forced colors.
6. Test dark and light themes.

## Screenshot protocol (for the owner who reviews by using the product)
For each changed screen capture: small (about 375 px), medium (about 768 px) and large (about 1440 px) windows,
light and dark, each of the six states where applicable, with real-length data. Compare against the reference or
approved specimen and list differences in a table: element, expected, actual, fix. Fix, recapture, then report.

## Design review rubric (score 1-5, fix anything below 4)
| Area | Questions |
|---|---|
| Hierarchy | Is the main action obvious within three seconds? Does the eye land in the right order? |
| Consistency | Same pattern for same job everywhere? Tokens only? |
| Clarity | Plain labels, no jargon or internal names, helpful empty/error text? |
| Effort | Fewest clicks and fields for the common task? Defaults sensible? |
| Feedback | Does each action show progress and result? Are limits explained? |
| Density | Right amount of information for the audience? Whitespace used deliberately? |
| Accessibility | Checklist above passes? |
| Responsiveness | Works at 360 and 1920 px? |
| Distinctiveness | Does it feel like this product and not a template? |
| Safety | Destructive actions confirmed? Permissions and plan limits honest? |

## Common pitfalls
- Building screens before tokens exist, then retrofitting colors page by page.
- Hiding unavailable actions with no explanation (users think the product is broken).
- Success and error shown only as red/green.
- Tables that are unusable on mobile and have no empty or filtered-empty state.
- Placeholder-as-label inputs; vague buttons ("Submit", "OK").
- Different spacing and radius per developer.
- Loading spinners over the whole page instead of skeletons for the part that is loading.
- Modals stacked on modals; long forms in dialogs.
- Components that work with the mouse only.
- Treating dark mode as an inverted palette without checking contrast.
- Treating the first generated design as final: show options, let the owner pick, then build.

## Handover
Keep `docs/` page for the design system: direction summary, tokens, component gallery link, accessibility
decisions, review checklist, and a list of known deviations with owners and dates.
