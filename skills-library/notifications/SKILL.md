---
name: notifications
description: Build transactional email, in-app, push and chat notifications with templates, preferences, deliverability and tenant branding. Use when sending any message to users.
---
# Notifications

1. Inventory messages: transactional (auth, billing, invites — always sent) vs product
   (activity, digests — preference-controlled) vs marketing (consent required, separate system).
2. One `notify(event, recipients, data)` entry point → channels by preference. Sent via
   background jobs; idempotent per event+recipient.
3. Templates in code, versioned, localized; preview and test rendering; plain-text part for email.
4. Deliverability: verified sending domain, SPF/DKIM/DMARC, bounce/complaint webhooks → suppress list.
5. Preferences per user per tenant; one-click unsubscribe for non-transactional; respect quiet hours.
6. Tenant branding/custom domains only if the PRD asks; never leak one tenant's name/data to another.
7. Log delivery status; never log message bodies containing personal data longer than needed.
Provider choice: `stack-selector` (research current options).
