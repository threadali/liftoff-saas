# Components, shells and state patterns

## Component inventory (build in this order)
Foundation: button (primary, secondary, ghost, danger; sizes; loading), icon button, link, input, textarea,
select, combobox, checkbox, radio, switch, slider, date picker, file dropzone, form field wrapper (label,
hint, error), tag/badge/status chip, avatar, tooltip, popover, dropdown menu, tabs, breadcrumbs, pagination,
card, table, list, accordion, dialog, drawer, toast, banner, progress, skeleton, spinner, empty state, command palette.
Each has: variants, sizes, states (default, hover, focus, active, disabled, loading, error), keyboard behaviour,
ARIA pattern, and an example in the gallery.

## SaaS shells
| Shell | Contents | Notes |
|---|---|---|
| Auth pages | Sign in, sign up, reset, verify, invite accept, SSO | Minimal chrome, clear errors, no tenant data before login |
| Onboarding | Wizard, one screen per step, progress, skip, resume | See `onboarding-flows` |
| App shell | Left sidebar (icons + labels), tenant/workspace switcher, user menu, search, notifications bell, help | Collapsible; active item clear; shows plan banner when relevant |
| Settings | Headed groups: Profile, Team and roles, Billing, API keys, Integrations, Security, Notifications, Data/export | Left sub-nav on desktop, list on mobile; destructive actions at the bottom in a clearly marked zone |
| Billing | Plan, usage vs limits, payment method, invoices, upgrade/downgrade | Visible to owner/billing roles only; honest limits |
| Admin console | Tenants, users, support actions, audit log | Separate area and visual cue; see `admin-console` |
| Public/marketing | Pricing, docs, status | Share tokens with the app |
Page header: title, one-line description, primary action right-aligned, secondary actions in a menu, breadcrumbs
for deep pages.

## Tenant switcher
Shows current tenant name and avatar, lists memberships with role, search when long, "create workspace",
keyboard accessible, switching reloads data for the new tenant (clear caches), never shows tenants the user
is not a member of, announces change to assistive tech.

## The six data-view states
| State | Pattern |
|---|---|
| Loading | Skeletons matching the layout; no spinner-only pages; keep header interactive |
| Empty | Friendly line, why it is empty, primary action, optional sample-data link |
| Error | What failed in plain words, retry button, support code (request id), keep other parts working |
| No permission | Say what is restricted and who can grant access; do not show broken UI |
| Plan limit | Show current usage, limit, upgrade or contact option; do not hide data silently |
| Partial/stale | "Last updated 5 min ago" with refresh; background sync indicator |
Also: **filtered-empty** ("No results for these filters" with a clear-filters button) is separate from empty.

## Forms
- Labels above inputs, always visible; placeholders are examples, not labels.
- Inline validation on blur, summary at top for submit errors with links to fields; errors say how to fix.
- Disable submit only when truly impossible and explain why; show saving state; prevent double submit.
- Autosave for long forms with clear status; unsaved-changes warning.
- Group related fields; progressive disclosure for advanced options.
- Sensitive actions: confirm by typing the resource name; show impact ("12 members lose access").
- Server errors map to field errors; preserve user input on failure.
- AI-suggested values: editable rows with a "+" to add and a source note; applied only after confirmation.

## Tables and lists
Sticky header, sortable columns with indicator, column visibility, density toggle, row selection with bulk
action bar, cursor pagination or virtualised scrolling, saved filters, empty and filtered-empty states,
responsive fallback to cards or a details drawer on small screens, export action respecting permissions, keyboard
row navigation, truncated text with tooltip and accessible full value, tabular numerals, right-aligned numbers.

## Dialogs, drawers, toasts
Dialog for decisions, drawer for editing context, toast for non-critical confirmations (with undo when possible),
banner for persistent issues (billing failed, trial ending). Focus is trapped and returned on close; Escape
closes unless data would be lost; one primary action; destructive buttons are red and not the default focus.

## Navigation
Left sidebar groups (Work, Insights, Settings), badges for counts, keyboard shortcuts documented, command
palette for power users, recent items, consistent back behaviour, deep links work after login and tenant switch.

## Responsive rules
Design mobile first for content, desktop first for dense admin tools; sidebar collapses to icons then a drawer;
tables degrade to cards; touch targets 44 px; no horizontal scroll except data tables with a visible hint;
test at 360, 768, 1280 and 1920 px widths.

## Feedback and progress
Anything over a second shows progress (skeleton, bar, or step count); long jobs show status in a notification
center and are cancellable (`background-jobs`); optimistic updates roll back with a message on failure.

## Role- and plan-aware UI
Fetch capabilities from the server (`access-control`): hide what is irrelevant to a role, disable what is
possible but not currently allowed and say why, and show upgrade prompts for plan-gated items (`billing-subscriptions`).
The UI never decides authorization; it mirrors server answers.

## Performance and quality of feel
Optimise first paint (critical CSS, code splitting by route), avoid layout shift (reserve image sizes),
virtualise long lists, debounce search, keep interactions under 100 ms to feel instant, use skeletons not blank screens.
