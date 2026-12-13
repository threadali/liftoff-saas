# Design direction and tokens

## Direction brief (fill in before any screen)
| Question | Answer |
|---|---|
| Who uses it and for how long per session? | e.g. operations managers, hours daily |
| Feeling in three words | e.g. calm, precise, trustworthy |
| Not this (anti-references) | e.g. neon gradients, stock illustrations |
| Reference products and what to borrow | one thing each, not the whole look |
| Density | comfortable / compact / user-switchable |
| Brand assets available | logo, colors, fonts, tone of voice |
| Accessibility target | WCAG 2.2 AA minimum |
| Languages and text expansion | |
Produce a one-screen specimen: type pairing, color palette with roles, a card, a form, a table row, a button
set. Show two options when the user is unsure; they pick, then you generate the rest.

## Anti-generic checklist
A product looks template-made when everything is default. Choose deliberately:
- [ ] A distinct type pairing or at least tuned sizes, weights and line height, not only the system default.
- [ ] A restrained palette with one confident accent; neutrals tinted toward the brand, not pure gray.
- [ ] Meaningful empty states with specific copy, not "No data".
- [ ] Icon set chosen once, one stroke weight and corner style.
- [ ] Consistent radius and shadow language (for example crisp and flat, or soft and elevated), not mixed.
- [ ] Micro-interactions that explain state (saved, syncing), subtle and short.
- [ ] Real content in mockups, never lorem ipsum, including long names and empty values.
- [ ] A voice: buttons and messages written in the product's tone ("Invite teammates", not "Submit").
- [ ] No decoration that carries no information (floating blobs, gradients behind everything).

## Token layers
1. **Primitive**: raw values (`blue-600: #...`, `space-4: 16px`).
2. **Semantic**: roles (`color-bg-surface`, `color-text-muted`, `color-border-subtle`, `color-accent`, `color-danger`).
3. **Component**: optional overrides (`button-primary-bg`) referencing semantics.
Components use semantic or component tokens only. Dark mode swaps semantic mappings, not component code.

## Token set (illustrative names and values; choose your own)
```
color:   bg-canvas, bg-surface, bg-raised, bg-hover, border-subtle, border-strong,
         text-primary, text-secondary, text-disabled, accent, accent-hover, on-accent,
         success, warning, danger, info (each with bg and text variants)
type:    font-sans, font-mono; sizes 12/14/16/18/20/24/30/36; weights 400/500/600; line heights 1.4-1.6 body, 1.2 headings
space:   4, 8, 12, 16, 24, 32, 48, 64
radius:  2 (inputs/tags), 6 (buttons/cards), 12 (dialogs), full (avatars)
shadow:  none, sm (cards), md (menus), lg (dialogs)
motion:  fast 120ms, base 200ms, slow 320ms; easing standard; honour prefers-reduced-motion
layers:  base 0, sticky 10, dropdown 20, overlay 30, modal 40, toast 50
breakpoints: sm 640, md 768, lg 1024, xl 1280
```
```css
/* CSS custom properties, illustrative */
:root { --bg-surface: #ffffff; --text-primary: #14181f; --accent: #3558e8; --radius-md: 6px; }
[data-theme="dark"] { --bg-surface: #151a22; --text-primary: #eef1f6; --accent: #7d95ff; }
```
Frameworks have their own theming mechanisms (CSS variables, theme files, utility-config): map tokens into
whichever the chosen library uses, in one file.

## Contrast and color rules
- Text 4.5:1 against its background (3:1 for large text and UI boundaries) as the AA baseline; verify with a
  checker, in both themes, for every semantic pair including disabled and placeholder text.
- Never rely on color alone: pair with icon, text or pattern (status chips have an icon and a word).
- Test with simulated color blindness and in grayscale.
- Charts: use accessible palettes with direct labels; limit series count; provide a table alternative.
- Brand color may fail contrast as text: use a darker text variant and the brand color for fills.

## Typography
One or two families. Body 14-16 px for apps; headings from the scale; measure 60-80 characters for reading
text; tabular numbers for data columns and money; monospace for ids and code; avoid tiny text for
anything actionable. Web font loading: subset, preload, `font-display: swap`, fallback metrics to avoid layout shift.

## Spacing and layout
4/8-point rhythm; page max width for reading pages, full width for data pages; consistent gutters;
left sidebar fixed width (collapsible to icons), content area scrolls, header sticky when useful.

## Density modes
Offer comfortable and compact (row height 40 vs 32) through tokens, remembered per user. Defaults per
audience from the brief.

## Theming and white label
If tenants can brand the app: limit to logo, name and accent color; compute accessible text colors from the
accent automatically; never allow raw CSS injection; validate uploads (`file-storage`).

## Documentation of the system
One living page (a component gallery or Storybook-like page) showing tokens, components, variants, states
and usage notes; code and docs change in the same commit; deprecations listed.

## Content design basics
Sentence case labels; verbs on buttons; plain words (no internal names or standards codes); numbers with units;
dates in the user's locale and time zone; error messages say what happened and what to do next; empty
states say what the area is for and offer the first action.
