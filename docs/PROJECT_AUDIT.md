# Her Magical Kingdom · Phase 0 completion report

17 December 2026 · Local source and runtime baseline · **Production on hold**

[Feature register](EXISTING_FEATURE_INVENTORY.md) · [Plan and tracker](IMPLEMENTATION_PLAN.md) · [Risk register](RISK_REGISTER.md) · [Test evidence](TEST_REPORT.md)

## Decision

Preserve V123 with Cherry Blossom Village V2 as the integration candidate. The game ran on loopback, its supplied automated logic tests passed, and its deployable tree matches the previous local Cloudflare artifact. These results establish a local baseline. No live Firebase project, GitHub visibility, Cloudflare account, DNS ownership, Google popup, FCM sender or production deployment was verified. Proceed to environment isolation only upon approval. No application implementation in this phase.

### Scope and provenance

- Reference root is /workspace/v123 on feature/living-princess-expedition-v123, base 2a6b3ab4317ecaf40768f58f2fbfce85f0034ce3. It has no configured remote. The separate /workspace/Kingdom origin checkout is at 18bbb5d (V105). Neither proves the remote default branch. Comparing local archives found exact content equality for all 129 public files against HMK-Cherry-V2-Cloudflare.zip.
- Before Phase 0 additions the candidate contained 396 regular files outside Git metadata and the external dependency link. Seven tracked files already differed from HEAD. The working tree also contained VALLEY.md, four Sakura modules, tests/valley.mjs and sixteen earlier planning documents outside HEAD. A checkout of HEAD alone would omit working gameplay. The previous [file register](architecture/05_FOLDER_STRUCTURE.md) lists 380 files preceding those sixteen documents. The checkpoint manifest captures all 396.
- Inspected first-party runtime, Node tooling and dependency manifest, local server, data rules, previous architecture, QA artifacts and git status. Vendored libraries and binary assets were inventoried. No third-party code security certification or external testing is implied. Prior architecture documents are historical proposals. The new [tracker](IMPLEMENTATION_PLAN.md) controls phase numbers, routes, notification choice, checkpoint frequency and budget in this brief.

## Current system and gaps

|Area|What runs today|Production consequence|
|---|---|---|
|Frontend|package.json pins React and React DOM 19.0.0, Three.js 0.180.0, Firebase 11.10.0 and esbuild 0.25.12. public/index.html imports public/src/main.js via native ESM and an import map. public/vendor holds browser dependencies. tools/vendor.mjs and tools/package.py prepare distribution. No npm build script exists.|Use an explicit publish allowlist. Never upload the full project, private rehearsal archive, backups or historical media.|
|3D and movement|public/src/world.js mounts the renderer, controls, terrain spline, rig, activities, lighting and a requestAnimationFrame loop. living-princess.js, camera-motion.js, explore-navigation.js and sakura-controls.js own animation, navigation and input. sakura-map.js, sakura-landscape.js and sakura-valley.js extend only the first world.|Save at stable transitions outside the render loop. Use validated safe ground when resuming a ride. Preserve existing coordinates, avatar, lights and effects.|
|Auth and authorization|public/src/login.js:8–34 loads Firebase from gstatic, observes session, uses Google popup, password login, linking, reset and local or session persistence. cloud-config.js selects her-magical-kingdom. firestore.rules:4–8 checks invited/{uid}.enabled for protected documents.|A logged-in Firebase user is not necessarily invited. Introduce an explicit access decision before progress creation. Keep the provider flow. No trusted admin role found.|
|Data and state|main.js:49–90,125–175,227–231 combines React hooks, a mutable journey profile and UID-scoped localStorage. account-storage.js and royal-backup.js support older keys. journey-store.js:39–94 talks directly to Firestore using authenticated server reads and transactions. No first-party IndexedDB recovery queue found.|Cloud covers a subset. Browser backup and SDK persistence cannot restore all authoritative state. Avoid dual writers.|
|Journey and entrance|awakening.js gates first selection and waiting, royal-flight.js and expedition.js run the 60-second film and loading barrier. journey-store.js creates one locked choice and reads the winning profile on contention. main.js:134–157 restores or replays.|Preserve both approved branches, short return, reduced motion, skip and replay. Do not restart selection when offline or on a failed lookup.|
|Daily progression|rules.js:1–12 computes client day. firestore.rules:9–35 uses request time from 2026-12-31 18:30 UTC, accepts today or reserved missed days and restricts reservations to five and one per date. main.js:173–174 derives a schedule from the profile.|Keep Jan 1 through Mar 26 IST. A reservation can still be used on another date. Do not introduce a new penalty. A browsing cursor is not authority.|
|Puzzles and personal content|advanced-config.js, expert-engine.js and expert-ui.js run circuit, optics and six-digit challenges. main.js:605 sends the aggregate winning trial. journey-store.js checks the three locally. Rules compare a code for the grant. tools/seed.mjs prepares 170 private questions and 85 solutions. journey-ui.js:48–76 supports review and Unicode text. firestore.rules pairs answer creation with completion.|Server does not persist each trial. Browser-shipped verifiers expose code material. Keep personal content out of builds, store content version with each future submission. Plan historical reads separately.|
|Economy and activities|royal-rewards.js, royal-panels.js, petal-house.js, royal-2048.js and activities.js manage local unlocks, items, stars, gifts and stamps. journey-store.js reconstructs stars and gems. No production spend ledger or coins found.|Avoid synthesizing a coin economy. Reconcile old rewards without losing items or crediting a repeated completion.|
|PWA, communications and administration|public/sw.js installs a precache and uses network-first fetch. public/manifest.webmanifest has one SVG. main.js emits timed foreground notices. tools/studio.js is a rehearsal tool. firebase.json configures Firestore rules and a local emulator.|No cloud sender, durable device-token management, role-audited dashboard, deployed backend routes or protected release pipeline found.|
|Long-term content|royal-panels.js:9 reads diary flags and renders generic text. main.js:588 computes birthday vault eligibility. Current questions are gated by available() and do not provide a general completed-memory archive.|Design owner-only historical reads, approved certificate and finale replay separately. Do not fabricate missing personal content or add a seventh world.|

### Performance and maintenance

The public directory totals 11,154,730 bytes before compression. Loading all LOD files during installation competes with startup. Cover asynchronous texture/model cancellation, shader compilation, instance density, render-loop allocations, resize, multi-world disposal and camera clearance in profiling. VALLEY.md recorded an earlier wide shot of 1,325 draws and 745,984 triangles. That is historical renderer telemetry, not a mobile speed measurement. No current hardware FPS claim.

The alternate MiniGame cases in mini-ui.js coexist with the ExpertGame mount. miniConfig and key artwork still have consumers. The older puzzles.js, puzzle-ui.js, rigged-princess.js, regency-gown.js and royal-head.js were outside the earlier main.js relative import graph. Verify dynamic loading, old saves and worker references before any retirement. No modules removed.

## Phase 0 change record

**Objective.** Establish a reproducible source, test, risk and private recovery baseline before implementation.

**Created.** docs/PROJECT_AUDIT.md, docs/EXISTING_FEATURE_INVENTORY.md, docs/IMPLEMENTATION_PLAN.md, docs/RISK_REGISTER.md and docs/TEST_REPORT.md. A private local checkpoint outside the project and a documentation-only delivery archive accompany this work.

**Modified existing files.** None. The original 396 files are hash checked against the checkpoint. Preserved gameplay, artwork, questions, login, saves, Firestore rules and all earlier documentation. No API, schema, runtime security, package, deployment, Git branch or billing changes.

**Tests.** See [test report](TEST_REPORT.md) for exact passes, cancelled requests, follow-up and skipped checks. No failed suite. [Risks](RISK_REGISTER.md) include incomplete server enforcement and partial device restoration.

**Owner actions.** Confirm the V123 candidate and intended private repository, approve P1 isolation work, and decide whether a private January rehearsal is acceptable. No account secrets are required for this review. No permission to purchase, migrate or publish is assumed.

**Rollback.** Revert only the listed documentation additions if unwanted. For recovery of the existing project use the separate-directory procedure in the [test report](TEST_REPORT.md). No production rollback is needed.

**Recommended next phase.** P1 architecture and isolated environments. The Phase 0 checkpoint is a source backup, not a Firestore backup.
