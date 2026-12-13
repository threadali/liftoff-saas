---
name: ui-design-system
description: Set up and apply a SaaS design system - design direction, tokens, components, layout shells (auth, app, settings, billing, admin), data-view states, forms, tables, accessibility and responsive behaviour - with a non-generic visual identity. Use when building UI, choosing a component library, or reviewing how the product looks and feels.
---
# UI design system

Consistent, accessible, and not the default template look. Decide the direction first, then tokens, then
components, then screens built only from those parts.

## Procedure
1. **Direction first**: audience, tone (calm, playful, technical), 2-3 reference products the user likes, brand
   colors/fonts if any, density (roomy vs data-heavy). Propose one distinctive direction with a small
   specimen (type, color, one card, one table) and get approval (`references/direction-and-tokens.md`).
2. **Tokens**: color with light and dark and WCAG AA contrast, type scale, spacing, radius, shadow, motion,
   z-index, breakpoints. One source of truth; components read tokens only; no raw hex in components.
3. **Component library**: choose via `stack-selector` (headless primitives, a styled kit, or build) with
   live research of maintenance, accessibility, theming and bundle cost. Document each component's variants and
   states once (`references/components-and-shells.md`).
4. **SaaS shells**: auth pages, onboarding, app shell with tenant/workspace switcher and left sidebar of icons
   and labels, settings (profile, team, billing, API keys, security), billing, admin console. One page-header
   pattern with title, description and actions.
5. **Every data view has six states**: loading, empty (with a next action), error (with retry), no
   permission, plan limit (with upgrade path), and partial/stale. A control that cannot act is disabled and
   says why. Anything over a second shows progress.
6. **Forms, tables, dialogs**: patterns for validation, destructive confirmations, bulk actions, filters,
   pagination, empty search, long text, and responsive behaviour (`references/components-and-shells.md`).
7. **Accessibility**: keyboard paths, visible focus, labels, roles, announcements, reduced motion, 44 px touch
   targets, color not the only signal (`references/accessibility-and-review.md`).
8. **AI suggestions in the UI**: proposed values appear as editable rows with a "+" and the source; nothing
   is applied until the person confirms.
9. **Review before shipping**: screenshot at a small and a large window in light and dark, run the design
   review checklist, list differences from the reference, fix, then report. Optional community skills
   (`ui-ux-pro-max`, `taste`): see `kit.mjs skills external --row design`; verify and ask first.

## Questions for the user (with defaults)
- "Show me two or three products whose look you like, and any brand colors or logo." Default: propose one
  direction with a preview and let the user pick or adjust.
- "Dense and powerful, or airy and simple?" Default: simple first; add density controls for tables later.
- "Light, dark, or both?" Default: both, following the system setting, with a toggle.
- "Which languages?" Default: one now; design for text expansion and right-to-left readiness.

## Done when
- Tokens, components and shells exist once and every screen uses them; no one-off styles.
- Each data view shows all six states in a screenshot at small and large sizes.
- Keyboard-only use of the main flows works; contrast checks pass; reduced motion honoured.
- The user approved the direction on a specimen before bulk screens were built.
- Tenant switcher, role-based hiding and plan-limit messages agree with `access-control` and `billing-subscriptions`.

## Load more
- `references/direction-and-tokens.md`: choosing a direction, anti-generic checklist, token set with sample values, theming, density.
- `references/components-and-shells.md`: component inventory, SaaS shells, forms, tables, dialogs, state patterns, responsive rules.
- `references/accessibility-and-review.md`: accessibility checklist, test steps, design review rubric, screenshot protocol, pitfalls.
- Related: `onboarding-flows`, `notifications`, `admin-console`, `product-analytics`.
