# 13 TESTING STRATEGY

Her Magical Kingdom · Phase 0 · 17 December 2026 · Planning only, pending approval

[Report index](01_PROJECT_AUDIT.md) · [Next](14_COST_ESTIMATION.md)

## Phase 0 evidence

Ran the following locally with Node v24.22.3 and pre-existing dependencies. All five entry points exited successfully. No install, build, seed, cloud connection or deployment was required.

|Command|Observed result|
|---|---|
|node tests/gate.mjs|State barriers, A/B, cancellation, double confirmation, failed write, retry, UID separation, restore, legacy copy and QA boundary passed. 170 records, dates, 85 trial proofs and simulated completion totals of 255 stars and 12 gems passed.|
|node tests/v123.mjs|Sampled five aspect ratios, maximum rail speed 30.87 units/s and peak angular rate 116 degrees/s. Rig checks passed at 14,652 / 27,616 / 61,904 triangles and 50 joints. These are numeric checks, not FPS.|
|node tests/regression.mjs|85 circuit, laser and code transitions, keys, gating, QA, IST, cooldown, recovery, stamps and hunts passed. Legacy cooldown helpers passing does not make them the current personal question policy.|
|node tests/package.mjs|129 public files, syntax, original bank and rig hashes, question isolation, 123 unique worker entries passed. This does not establish code secrecy.|
|node tests/valley.mjs|Eleven terrain routes, water and bridge constraints, deck, maze and checkpoint escape passed.|

Cross-checked all 129 public files against the prior Cloudflare ZIP. Existing docs/TESTING.md, docs/results/rules.log, docs/PERFORMANCE.md and VALLEY.md document earlier experiments. They are historical. No emulator, new browser render, real Google login, Firebase write, notification delivery, device run or external vulnerability scan was performed in Phase 0.

## Required acceptance matrix after approval

|Layer|Fixtures and assertions|Release evidence|
|---|---|---|
|Unit and calendar|All 85 × 2, ±1 ms around each IST midnight, days 0/1/15/16/31/32/45/46/59/60/74/75/85/86. No browser timezone or DST dependence. Five reservations, sixth denied and one reservation per date.|Deterministic fixtures with frozen server clock and business date.|
|Auth and data policy|Use tests/cloud.mjs in local emulator with synthetic principals and synthetic private fixtures. Google popup, linked account, expired token, disabled invite, foreign UID, anonymous, role downgrade and stolen stale session simulated in isolated tests.|Rules matrix plus API authorization tests using actual IAM path in staging.|
|Journey and answers|Race A versus B, duplicate save, refresh mid-film, failed ACK, code-only input denied, wrong branch denied, future questions hidden, whitespace denied, Tamil/English/Tanglish and line breaks preserved, maximum text, duplicate conflict.|One lock, one answer, one credit and no leaked content in traces or caches.|
|Sync and commerce|Two devices spend concurrently. Merge old balances, signed-out queue, duplicate claim, lost response, offline midnight, backup import twice, version conflict, blocked storage.|Canonical profile and ledger reconcile exactly. No negative balances or replay awards.|
|3D continuity|All six stage layouts, 22 registered activities, 11 Valley stops, photo, boat exit, maze, flight skip/replay, gyro refusal, rotation, wish time, character retry and context loss.|Real device video, console log, frame-time percentiles and before/after memory.|
|PWA and release|Cold, warm, offline, old worker, install/uninstall, stale clients, asset mismatch, missing SDK, permission denial, CSP popup, robots and API no-store.|Clean artifact listing, browser storage inspection, HTTP tests and rollback proof.|
|Performance|Profile 20 minutes and repeat ten world swaps on Android mid-range, iOS Safari/installed, desktop Chrome/Edge and a low-memory fallback. Include 360° orbit, flight, night and fireworks.|Target 30 FPS at supported mid-range, 60 on capable devices. Record p50/p95 frame time, stalls, draw calls, heap, GPU memory where available, transfer and first interaction. No phone result yet.|

## Backup and recovery rehearsal

Proposed initial objectives for owner review are ≤24 h data loss and ≤4 h restore time. These are unproven and may be unacceptable for irreplaceable birthday responses. Require explicit risk acceptance or a shorter verified interval. An online transaction alone is not a backup.

1. Before migration and at a defined daily boundary, trusted operator takes a read-only consistent export to encrypted owner-controlled storage. Use a supported point-in-time REST read across paginated collections where available. Otherwise briefly freeze writes, drain receipts and export at one revision. Explicitly traverse subcollections. Include invitations, roles, question versions, profile, days, answers, wallet, ledger, audit and command receipts. Back up policy, release metadata and user UID mapping separately. Do not store tokens or credential keys alongside data.
2. Record counts, UTC time, schema, key identifier and checksums. Keep two independent encrypted copies, restrict access and monitor missed runs. Proposed rolling 7 daily and 4 weekly copies pending privacy approval. No automated managed export, PITR or paid storage assumed. If a secure free scheduler is unavailable, track a manual daily export and prove execution.
3. Restore first in an isolated disposable environment. Deny clients, validate keys, import parents and children with deterministic IDs, preserve timestamps and compare every count and hash. Verify Auth UIDs still resolve. Firestore does not back up Google accounts. Test a disabled account, one A and B account, consumed recovery, duplicate receipt and final-day award. Dry-run deletion and tombstone reapplication to avoid restoring deleted personal data.
4. On incident, freeze affected writes, snapshot current state, identify the last safe copy, reconcile later verified events, compare ledger and answers, seek explicit restore authorization and reopen gradually. Record actual RPO/RTO. No automatic overwrite of live records.
