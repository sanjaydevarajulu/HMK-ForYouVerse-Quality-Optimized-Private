# 07 AUTHENTICATION FLOW

Her Magical Kingdom · Phase 0 · 17 December 2026 · Planning only, pending approval

[Report index](01_PROJECT_AUDIT.md) · [Next](08_API_ARCHITECTURE.md)

## Preserve current login

public/src/login.js:8–34 initializes Firebase once, observes Auth state, selects browser local or session persistence, signs in via Google popup, supports email/password, links credentials, resets passwords and signs out. cloud-config.js identifies her-magical-kingdom. A web configuration identifies a project but confers no admin authority. The Firebase authDomain remains the provider helper domain unless separately reviewed. No changes to login or provider settings in Phase 0.

## Proposed sequence

1. Load the public landing and game shell. Keep private UI hidden while Firebase resolves the account. On explicit user action retain the existing popup and provider choice. Report cancellation and blocked popup distinctly, with a user-initiated retry.
2. On a stable user, obtain a Firebase ID token through the SDK and send it in the Authorization bearer header to GET /api/v1/session. No query strings, token copies in game saves, admin cookies or custom password store.
3. Backend accepts only a signed, in-date Firebase ID token for the configured project. Verify RS256, key ID, Google secure-token keys, audience, issuer https://securetoken.google.com/PROJECT_ID, nonempty subject, issued-at, expiry and auth_time. Reject arbitrary issuers and unexpected algorithms. Cache public keys to their published lifetime. Fail closed when verification is unavailable. Resolve UID from sub.
4. Check disabled/revoked status for sensitive actions through a supported identity lookup and compare tokens-valid-after. Require a current invitation and account status, separate role checks for admin. A successful Google login without invitation receives an access-denied state, no player data. If identity lookup cannot be proven in the free runtime, block privileged actions.
5. Fetch minimal profile and server time. A confirmed absent profile permits invitation UI. A failed or offline lookup never means a new account. Submit one choice atomically. If another device won, display the stored choice. Do not switch, relock or create parallel accounts.
6. Restore approved state and same-UID local journal. Start the first film only after persistence, or short return for an existing profile including interrupted users. Replay stays visual only. Mark entrance seen after presentation.
7. Refresh once on an expired token using Firebase. Replay only idempotent requests. On user switch increment an account epoch, cancel requests, discard late callbacks, stop audio/render, clear in-memory personal text, detach push and close the previous UID journal. Prompt before removing unsent private work. On confirmed sign-out remove local sensitive caches for shared devices.
8. Link providers only after recent authentication and explicit intent. Require the UID to remain unchanged. On credential collision stop and recover the original account through Firebase. Never combine by email. Losing an account is not permission to reset a journey.

### Operational requirements

Owner verifies the apex authorized domain, Google consent branding, allowed OAuth helper URI, email action links, provider status and test UID in an isolated environment. Keep optional existing linked sign-ins until migration is approved. Test Safari/iOS popup behavior, persistence disabled, multiple tabs, sign-out while writing, revocation and clock skew. Admin requires recent login and an additional supported factor or separate access boundary. Without it sensitive admin actions stay disabled. Test accounts and local sandbox entry cannot obtain production rights.
