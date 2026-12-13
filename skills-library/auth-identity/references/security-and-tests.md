# Auth security checklist and tests

## Threats to design against
| Threat | Defence |
|---|---|
| Credential stuffing | Rate limit per account and IP, breach-list check, MFA, alert on spikes |
| Account enumeration | Same response and timing for unknown/known email on login, reset, signup (send "if an account exists" email) |
| Session fixation / theft | Rotate id at login; httpOnly secure cookies; bind lightly to user-agent; revoke on password change |
| CSRF | SameSite cookies plus anti-CSRF token on state-changing requests |
| Open redirect after login | Allow-list return URLs or same-origin paths only |
| Token reuse / guessing | 128+ bits of randomness, hashed at rest, single use, expiry |
| Reset poisoning | Build links from configured base URL, never from the Host header |
| OAuth/OIDC attacks | state, nonce, PKCE, exact redirect-URI match, verify email_verified |
| SAML signature wrapping, replay | Maintained library, validate audience and time, store assertion ids |
| Privilege escalation via invite | Role on invite capped by inviter; owner role only via transfer flow |
| Last-owner lockout | Cannot remove or demote the final owner |
| Stolen API key | Hashed, scoped, expiring, prefix for secret scanning, rotate on leak |
| Timing leaks | Constant-time comparisons for tokens and hashes |

## Checklist before release
- [ ] Passwords hashed with a library default (parameters reviewed); no custom crypto.
- [ ] All auth cookies httpOnly + secure + same-site; no tokens in URLs or local storage for long-lived secrets.
- [ ] Sessions revocable server-side; password change, MFA change and removal revoke other sessions.
- [ ] Rate limits on login, reset, MFA verify, invite accept, API key use.
- [ ] Email change requires re-authentication and confirmation on both addresses (notify the old one).
- [ ] MFA recovery codes hashed, one-time, regenerable; MFA disable requires re-authentication.
- [ ] Step-up auth for billing, API keys, member management, data export.
- [ ] Invitations bound to email, tenant fixed by inviter, expiring, single-use.
- [ ] Tenant selection verifies membership and tenant status on every switch.
- [ ] Logs contain event, user id, tenant id, ip; never passwords, tokens, codes, full cookies.
- [ ] Auth emails come from the verified domain and link to the configured base URL.
- [ ] Break-glass path for owners when SSO is enforced.
- [ ] Deactivation (SCIM or manual) kills sessions, refresh tokens and API keys.
- [ ] Bot protection on signup if abuse appears (verify the vendor live).

## Test list
Unauthorized and malformed
1. Protected route without a session -> 401 (API) or redirect to login (web).
2. Tampered, expired, replayed session cookie -> rejected.
3. Login: wrong password, unknown email -> same message and similar duration; lockout after N tries; reset after lockout.

Tokens
4. Reset token: works once; second use fails; expired fails; token for purpose A fails for purpose B.
5. Invite token: bound to email; wrong email cannot accept; role cannot exceed inviter; expired fails.
6. Magic link prefetched by a bot (GET) does not consume the token if you use a confirm step.

Tenants
7. User with membership only in A selects B -> 404/403, session unchanged.
8. Removed member's next request fails; their API keys stop working.
9. Dual-member switches A to B: data and permissions change with it.
10. Tenant id in the body or header ignored in favour of the session (see `tenancy-architect` tests).

MFA and recovery
11. TOTP accepts a code once per window; a recovery code works once; disabling MFA needs re-auth.
12. After password reset all other sessions end and the user is notified.

SSO (if built)
13. Assertion with wrong audience, expired, replayed id, or unsigned -> rejected.
14. Unverified domain cannot auto-join; enforced SSO blocks password login except the break-glass owner.
15. SCIM deactivation ends access within the stated time.

Use fake mail and fake identity providers in tests; no real network.

## Operational notes
- Monitor failed-login rate, reset volume, MFA failures, SSO errors per tenant; alert on spikes.
- Plan for the provider outage case: what degrades, and can existing sessions continue?
- Document the owner lockout procedure in `docs/` with the identity checks support must do.
- Privacy: store the minimum profile data; deletion removes identities and tokens (see `compliance-privacy`).

## Example: reuse test (Python / pytest, illustrative)
```python
def test_reset_token_single_use(client, user):
    raw = request_reset(client, user.email)
    assert client.post("/reset", {"token": raw, "password": "A-new-long-passphrase-1"}).status_code == 200
    again = client.post("/reset", {"token": raw, "password": "Another-long-passphrase-2"})
    assert again.status_code in (400, 410)
    assert not user.reload().check_password("Another-long-passphrase-2")
```

## Incident playbook (write it before you need it)
Suspected account takeover: bump session version, force reset, review audit log, notify the user.
Leaked API key: revoke, list usage since leak, notify tenant owner. Provider breach: rotate secrets,
invalidate tokens, force re-authentication, tell customers per contract and law.
