---
name: ui-design-system
description: Set up and apply a SaaS design system - tokens, components, layout shells (app, settings, billing, admin), empty/loading/error states, accessibility and a non-generic visual direction. Use when building UI, choosing a component library or reviewing how the product looks.
---
# UI design system

1. Direction first: audience, tone, 2–3 reference products the user likes, brand colors/fonts if
   any. Propose one distinctive direction (not the default template look) and get approval.
2. Tokens: color (with light/dark and accessible contrast ≥ WCAG AA), type scale, spacing, radius,
   shadow, motion. One source; components read tokens only.
3. Component library: pick via `stack-selector` (research current options) or build on headless
   primitives. Document variants in one place.
4. SaaS shells: auth pages, onboarding, app shell with tenant/workspace switcher, settings
   (profile, team, billing, API keys, security), admin. Consistent page header + actions.
5. Every data view has empty, loading, error, no-permission and plan-limit states.
6. Accessibility: keyboard paths, focus rings, labels, reduced motion, 44px touch targets.
7. Optional: the community `ui-ux-pro-max` / `taste` skills (see `kit.mjs skills external --row design`)
   — verify and ask first.
