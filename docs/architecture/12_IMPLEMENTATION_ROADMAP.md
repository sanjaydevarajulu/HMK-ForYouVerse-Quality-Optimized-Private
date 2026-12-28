# 12 IMPLEMENTATION ROADMAP

Her Magical Kingdom · Phase 0 · 17 December 2026 · Planning only, pending approval

[Report index](01_PROJECT_AUDIT.md) · [Next](13_TESTING_STRATEGY.md)

## Planning basis

Target T is **1 January 2027 00:00 IST**. This audit is dated 17 December 2026 UTC by the workspace. There are about 14 calendar days, fewer development days and holiday constraints. Estimates are engineering person-days, including focused tests and review, before external approvals and platform delays. Windows below are an aggressive sequence for parallel owners and an isolated rehearsal. They are not a promise of full implementation. No phase beyond documentation is authorized.

### P0 · 17 Dec · audit

Delivered this report. Owner reviews privacy, budget, dates, recovery policy and scope. Reference 2a6b3ab plus V2 files. No data or runtime changes. Discard documentation if rejected.

### P1 · 18–19 Dec · baseline and feasibility · 2–4 days

Depends on architecture approval. Reconcile README.md, VALLEY.md, package.json, tools/package.py, tools/vendor.mjs and private exclusions with the actual private repository. New CI artifact scan, release manifest and edge feasibility harness. No production DB changes. Prove a restricted development identity can validate tokens, complete a Firestore transaction and reject an uninvited UID under free limits. Owner verifies private repository, domain status, authorized test identity and region. Preserve both legacy checkouts. Risk is provider limits or incorrect baseline. Roll back by removing the rehearsal integration and retaining the offline reference. Stop if trusted backend cannot run.

### P2 · 19–22 Dec · identity and data boundary · 4–7 days

Depends on P1. Preserve login.js Google flow, persistence and provider linking. Modify journey-store.js behind an adapter, firebase.json and firestore.rules in an isolated environment. New functions/api/v1/session, server/identity, server/db, policy, contracts and admin role guard. Introduce schema revision, invitation and role documents without migrating live records. Test token verification, expiration, invitation, two-user denial, direct-path denial, transaction conflicts and revoked roles. Owner provisions isolated credentials only with approval. Risk is locking out legitimate users. Roll back adapter and isolated rules as a pair. Keep protected production writes off.

### P3 · 21–25 Dec · gameplay authority · 6–10 days

Depends on P2 contract and passing identity gate. Change advanced-config.js, advanced-codes.js publication, expert-engine.js, expert-ui.js, journey-store.js, journey-ui.js, rules.js, main.js and tools/seed.mjs. Add server/calendar, trials, journey, answer and receipt handlers. New days, recoveries and commands, versioned private verifiers and immutable answer transaction. Preserve puzzle content, all 170 original prompts, checkpoint numbers and approved branch lock. Test 85 × 2, midnight, two devices, recovery five, same-day denial, retries and cached clients. Owner signs off on reservation semantics, post-season availability and eligible login date. Risk is accidental early reveal. Roll back by freezing writes and pinning a compatible known-good API.

### P4 · 22–27 Dec · autosave, economy and migration · 6–10 days

Depends on P2 schemas and P3 receipt rules. Modify account-storage.js, royal-backup.js, royal-rewards.js, royal-panels.js, royal-2048.js, petal-house.js, activities.js, sakura-valley.js and main.js. Add client/sync, migration adapters, wallet, ledger, inventory, snapshot and reconciliation modules. Preserve legacy keys, entitlements, local test separation and side-game caps. Shadow-read backups. Test offline restart, browser eviction, blocked IndexedDB, duplicate claims, old origin import and restore twice. Owner resolves discrepancies and consents to any wish sync. Risks include lost progress, fabricated rewards and duplicate spending. Keep originals and migration mapping. Revert to last compatible snapshot plus committed-event replay.

### P5 · 23–28 Dec · administration, privacy and recovery · 4–7 days

Depends on P2, final restoration depends on P4. New web/admin, privileged Functions, audit journal, ops/backup and ops/restore. Review firestore.rules and seed operator permissions. Add subscription-free manual recovery and verify a scheduled alternative if allowed. No login redesign or default answer access. Test role separation, mutation review, encryption, credential loss, consistent recovery and revocation. Owner appoints operators, approves retention and holds recovery keys. Risk is privileged disclosure. Disable admin routes and revoke operator access, leave player records intact.

### P6 · 20–29 Dec · hosting, PWA, search, push and rendering · 5–9 days

Static work depends on P1. Push depends on P2 policy. Modify index.html, sw.js, manifest.webmanifest, main.js, world.js and asset loading only after approval. Add landing, headers, route list, scheduler, subscription handlers and delivery receipts. No world redesign. Preserve the 60-second film, all six worlds, camera, rig, clock, quality settings and notification preferences. Validate apex HTTPS, OAuth, old worker, device load, 11:11 dedupe and denied push. Owner confirms DNS, public copy, device availability and zero-cost feasibility. If optional delivery fails, disable sender and retain foreground reminders. Roll back shell, worker and redirects together.

### P7 · 28–31 Dec · release rehearsal and go/no-go · 4–7 days

Requires P1–P6 within approved scope. Extend tests/ and release records. No new product behavior. Rehearse backup, shadow migration, rollback and delayed ACK. Verify branch, UID, date, all remaining blockers and device matrix. Owner signs exact artifact and authorizes each production action separately. Risk is a compressed review. Freeze changes, reject failed builds and keep an isolated rehearsal available.

### T and later

Full estimate is **31–54 person-days**, excluding contingency. A single engineer cannot responsibly deliver that within this window. Critical chain is feasibility → identity → verified trials and immutable answers → migration and restore → accepted release. For a January 1 pilot, prioritize those controls, one invited account, current visuals and foreground reminders. Defer optional search, scheduled push, nonessential admin views and cosmetic synchronization only with owner consent. Do not silently drop existing local features. If core gates fail, run a private rehearsal only, make no personal submissions in QA and agree a late-start policy. Keep the original IST schedule unless explicitly changed.

For a green release, monitor first locks, successful submissions, latency and quota at launch, then exercise each world boundary in advance. Escalate any cross-account disclosure, double reward or missing answer immediately. Do not change campaign dates to hide delays.
