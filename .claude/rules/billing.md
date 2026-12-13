---
description: Payments, subscriptions, webhooks and entitlements
paths:
  - "**/billing/**"
  - "**/payments/**"
  - "**/subscriptions/**"
  - "**/checkout/**"
  - "**/webhooks/**"
  - "**/webhook*"
  - "**/entitlements/**"
  - "**/plans/**"
---
# Billing
- Verify webhook signatures with the provider's official method on the **raw, unparsed body**.
  Reject on failure. Check event type and account before acting.
- Webhook handlers are idempotent (store processed event ids) and tolerate out-of-order delivery.
  Re-fetch the object from the provider when state matters.
- Prices, plans and amounts come from the server or provider — never from the client.
- Entitlements (what a tenant may use) are checked server-side from a single source, not
  scattered plan-name `if`s. Limits are enforced where usage happens.
- Money is integer minor units + currency code. No floats.
- Test with the provider's test mode and signed test events. Never use live keys outside production.
