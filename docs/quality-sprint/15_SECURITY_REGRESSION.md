# Security Regression

## Verified locally

- tests/candidate.mjs checks synthetic identity validation, cross-UID isolation, revocation, duplicate receipts, branch race, calendar, gating, 170 IDs and dates, 510 trial accepts, inventory, wallet denials, 22 activity lifecycles, recovery, encrypted restore and notification leases.
- HMK_EMULATOR_JAR pointing at a pre-existing local Java 21 emulator jar with sh tests/emulator.sh on port 8181 passed 48 denied direct operations and tested candidate REST transactions, trial ordering, answer replay and encrypted restore to a second namespace. npm run test:rules passed separately against a new demo-hmk emulator for historical firestore.rules. Those rules must not replace server/firestore.rules.
- The synthetic HTTP origin tests reject alternative projects, mismatched issuer and audience, QA and missing rate limiting. Maintenance returns 503 in the synthetic Pages request. The sole permissive test fixtures are loopback-only or synthetic in memory. No console settings changed.
- The generated static tree is a positive allowlist with a private-bank byte scan, QA and solution exclusions, service worker checks and manifest hash verification. The source ZIP includes owner content and synthetic testing tools and is confidential. Only build/staging appears in the separate review archive.

## Boundaries

Do not infer deployment safety from string scans. Confirm hosted headers, public SDK domain, IAM, limiter interface and private seed controls on the exact owner revision when authorized. The browser outbox is UID scoped but plaintext on a trusted device with consent. Browser data deletion before acknowledgement can lose pending edits. Pagehide is best effort. The checkpoint batch interval is 45 seconds. Do not clear data or close an account while the review indicator shows pending writes. Expired-token retry is bounded to one per request and reuses the operation ID.
