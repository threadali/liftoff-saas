---
description: Tests and verification
paths:
  - "**/test/**"
  - "**/tests/**"
  - "**/__tests__/**"
  - "**/*.test.*"
  - "**/*.spec.*"
  - "**/*_test.*"
  - "**/e2e/**"
---
# Testing
- Test behaviour, not implementation. One reason to fail per test.
- Every bug fix ships with a test that failed before the fix.
- Tenant-owned features need cross-tenant negative tests; auth features need unauthorized tests.
- No real network, real payment or real email in unit/integration tests; use fakes or test modes.
- Never weaken, skip or delete a failing test to get green. Report it instead.
- Report results exactly as the runner printed them. "Should pass" is not a result.
