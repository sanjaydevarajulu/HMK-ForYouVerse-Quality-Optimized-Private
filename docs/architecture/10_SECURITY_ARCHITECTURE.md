# 10 SECURITY ARCHITECTURE

Her Magical Kingdom · Phase 0 · 17 December 2026 · Planning only, pending approval

[Report index](01_PROJECT_AUDIT.md) · [Next](11_HOSTING_AND_DEPLOYMENT.md)

## Trust boundaries and controls

The browser, an installed PWA, developer tools, QA artifacts and every uploaded save are untrusted. A private GitHub repository does not make shipped JavaScript confidential. Treat the Firestore policy as source evidence only. No live security probes were performed.

|Boundary|Current evidence|Required control and negative test|
|---|---|---|
|Puzzle integrity|advanced-codes.js contains the public lookup, expert-engine.js and advanced-config.js run locally. Rules compare proof.|Remove answer material from output, historical CDN caches and new service workers. Validate complete ordered outcomes server-side. Old builds must no longer grant keys. Keep approved personal content unchanged.|
|User isolation|firestore.rules member checks UID and invitation. Answers have create/get only.|Require verified tokens, active invitation and ownership for every route. Test two users, anonymous, revoked and expired sessions. No wildcard document API.|
|Journey and privacy|users document allowlisted changes, single question reads.|Freeze journey and timestamps. Bank and answers accessible only through scoped operations after cutover. Refuse list, cross-branch reads, modification and replay with changed payload.|
|Admin|No admin claim exception or UI found.|Deny by default. Distinct operator, support-read and auditor roles. Separate immutable audit, recent login, additional access control, no self-elevation.|
|Game economy|royal-rewards.js, royal-backup.js, local timers.|Treat scores and balances as claims. Recompute from verified events. Idempotent writes and stable event IDs.|
|Logs and backups|Private HTML and JSON exist. Draft text may be personal.|No tokens, draft text, responses, wish text, question text or direct push endpoints in logs, error traces, query strings, analytics or screenshots. Encrypt backup and restrict access.|
|Browser safety|React text fields, inline import map, external SDK and blob assets.|Use text rendering. Validate backup schema and sizes. Test markup as inert text. Hash approved inline import map, stage CSP report-only before enforcement.|
|Service credentials|cloud-config.js is public. tools/seed.mjs expects privileged credentials.|No service credentials in frontend, Git or pull-request builds. Dedicated server identity and separate seed and restore identities. Restrict project scope, rotate with overlap and emergency revocation.|
|Notifications|Browser timer plus Notification only.|Permission on explicit gesture, subscription deletion, endpoint validation with no internal network targets, private generic messages, replay suppression.|
|Cost and availability|No application API limiter found.|Reject invalid requests cheaply, bound input and pagination, limit by identity and operation, control transaction retries and daily volumes. No fail-open fallback.|

## Policy transition

1. Archive existing rules and test fixtures. Use synthetic content, new isolated identities and the emulator. Build a matrix for every read, create, update, delete and list path. Test old allowlisted client access before migration.
2. Prepare read-only maintenance state and minimum supported build version. Stop legacy writers. Take a consistent export. Verify the edge API with client-deny rules in isolation. Explicitly test the server identity because IAM bypasses rules. App Check may reduce abuse after feasibility tests but cannot replace user authorization.
3. Activate API-only writes and deny direct protected reads and writes. Keep a separate break-glass owner procedure with short-lived credentials, two-person review where available, reason and alert. No database browser in the admin dashboard.
4. Monitor authorization failures, costs, fan-out, retries and unusual award rates using aggregate data. On incident freeze affected writes, revoke sessions and keys, preserve sanitized evidence, assess exposure and notify affected people as appropriate. Restore only a known-safe version. Do not silently reopen weaker legacy grants.

## Privacy decisions for approval

Default admin has no personal-answer view. Infrastructure operators with database access can still read plaintext. Do not claim end-to-end secrecy. If only the player may decrypt, require a separate key-recovery design before release. Decide retention, export, correction and deletion procedures, including backup expiry and any consent obligations. Everyday immutable gameplay must coexist with authorized privacy actions. Separate production and test data. Never feed real submissions to CI or public search.
