# Analytics decision guide

Verify live before choosing any named product: prices, free tiers, regions and retention terms
change. As of 2026-12-13 nothing below is a price claim; check each vendor's pricing page.

## 1. Where do events live?

| Option | Good for | Costs / risks |
|---|---|---|
| A. Own table in the app database (`analytics_events`) | Early stage, small volume, privacy-strict customers, joins with billing data | Grows fast; heavy queries can slow the app; you build charts yourself |
| B. Product-analytics service (hosted or self-hosted) | Funnels, retention, session replay, feature usage without building UI | Data leaves your control (hosted); tenant model often needs "groups" setup; per-event cost at scale |
| C. Warehouse plus transform plus BI | Revenue and cohort accuracy, many data sources, finance reporting | Needs someone to own it; latency of hours; cost of tooling and people |
| D. Mix: server events to own table, copy to a service | Most teams after the first 100 customers | Two copies must not drift; one tracking plan governs both |

Recommended default: A for the first months, with the `track()` wrapper so B or C can be added
later without touching feature code. Move when a real question cannot be answered, not before.

## 2. Hosted vs self-hosted service
- Hosted: fastest start, vendor handles upgrades; data processed by a third party (subprocessor, list it, see `compliance-privacy`); check region options.
- Self-hosted: data stays with you, good for strict customers; you operate it (storage, upgrades, backups). Needs a person responsible.
- Either way: confirm the vendor's retention and deletion API exists, because you must honour deletion requests.

## 3. Consent model
| Model | Behaviour | Use when |
|---|---|---|
| Opt-in | No non-essential tracking until the person agrees | Users in regions with strict consent rules (assume yes if unsure) |
| Opt-out | Track by default, easy switch off | Regions and contracts that allow it |
| Cookieless / first-party only | No third-party cookies, aggregate counts | Marketing site; reduces banner need but does not remove every legal duty |
| Essential only | Only events needed to run the service (billing, security, audit) | Always allowed; keep this list short and written down |

Ask a lawyer where the answer matters. This is not legal advice.

## 4. Identity
- Anonymous visitor id before login, merged to `user_id` at signup (store the merge; do not rewrite history silently).
- Use a pseudonymous `user_id` (internal uuid), never the email, as the identity key.
- Tenant is a group-level property: `tenant_id` on every event, plus tenant traits (plan, size band, signup month) maintained from the server.
- Staff and impersonation sessions are excluded from product metrics (`actor_type = staff`).

## 5. Client vs server capture
| | Client | Server |
|---|---|---|
| Strength | Sees UX (views, clicks, scroll) | Reliable, not blockable, trusted identity |
| Weakness | Ad blockers drop 10 to 40 percent of events (varies by audience; measure yours); spoofable | Does not see UI |
| Use for | Navigation, feature discovery, UI experiments | Signup, activation, billing, invites, permission changes, exports |

## 6. Experiments
- Assign variants server-side, deterministic by tenant (not user) when the feature is tenant-wide, so members of one company see the same thing.
- Record the assignment as an event (`experiment_assigned`) with the variant.
- Do not call a winner before the planned sample size; stats tools differ, pick one and write the rule.

## 7. Build or buy the dashboard
Start with 5 saved queries (activation rate, weekly active tenants, retention by signup month, MRR, churn). Add a BI tool only when more than one person needs self-serve exploration.

## 8. Questions that decide the option
Answer these in `docs/DECISIONS` style notes (or an ADR) before picking:

1. How many events per day in 12 months, honestly? Under about 1 million per day, a single SQL table is usually fine; measure before deciding.
2. Do enterprise customers ask where data is processed? If yes, prefer own storage or a self-hosted service in a region you control.
3. Who will look at the data weekly, and are they comfortable with SQL? If not, a service with a visual funnel builder saves time.
4. Do finance numbers have to match the billing provider to the cent? Then revenue lives in billing data and the warehouse, not in the event stream.
5. Is there a person who will own the pipeline? An unowned self-hosted stack decays within a year.

## 9. Side-by-side by stage
| Stage | Suggested setup | Why |
|---|---|---|
| Pre-launch | Tracking plan only, `track()` wrapper writing to a table | Cheap, forces clarity |
| First paying customers | Same, plus 5 saved queries and a weekly review | Learn what activation means |
| 50 to 500 tenants | Add a service or warehouse copy fed from the outbox | Funnels and cohorts without hand-written SQL |
| Larger | Warehouse as source of truth for revenue and cohorts; service for exploration | Accuracy plus speed |

## 10. Exit plan
Write down how to leave the chosen tool: where raw events can be exported, in what format, and how
long it would take. If the answer is "we cannot", keep the copy in your own table.

## 11. What not to track
- Content users create (documents, messages, prompts) - track that it happened, not what it said.
- Anything you have no question for. Every event costs maintenance and carries privacy risk.
- Precise location, device fingerprints or anything used to follow a person across sites.

## 12. Record the decision
Write the choice, the alternatives you rejected and the date in the project's decision log (ADR from `templates/docs/adr.md`). Add the subprocessor to the list kept by `compliance-privacy` if a hosted service is used, and the review date (suggest 6 months) when you will recheck cost and fit.
