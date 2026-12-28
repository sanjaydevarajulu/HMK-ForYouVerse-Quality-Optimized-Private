# P01–P17 engineering tracker · 18 December 2026

**Rehearsal only. Live decision NO-GO.** All rows describe work in the isolated candidate. Local development across the requested scope has not granted approval to advance any provider or production gate. Evidence is summarized per phase here and in CANDIDATE_TESTS.md. Use OPERATIONS.md for the per-environment recovery procedure and APPROVAL.md for owner decisions.

## P01 · Environment isolation — local pass, edge blocked

The original V123 head 2a6b3ab has no remote. Its uncommitted Valley changes remain in /workspace/v123. The older Kingdom checkout at 18bbb5d has an origin and is not the integration base. Git bundle verification succeeded. All 396 source files matched the checkpoint manifest and working tree after a separate extraction. Phase 0 docs were copied forward. No branch was pushed or source overwritten. Candidate identity is the included SHA256SUMS, plus the local and dummy staging manifests under docs/evidence. No new Git commit.

ops/public.list pins 129 historical files. ops/extras.list enumerates replacements and site inputs. ops/build.mjs checks question literals, secret and test markers and excludes old puzzle lookups. The local artifact contains 142 files and dummy staging 143. The edge handler checks environment, project, issuer, audience, origins, maintenance, secret and rate limiter bindings. Runtime support, quotas and live IAM remain open. A typical transaction needs an account lookup, OAuth on cache miss, begin, membership, profile, wallet, receipt, optional day and question reads, and commit. Every write also uses a receipt. Measure request latency and subrequests at concurrency before accepting the free tier. No new spending.

## P02 · Authentication — integrated, live blocked

overlay/src/login.js retains Google popup, persistence, linked credentials and reset, with redirect fallback on popup blocking. Authorized loads the API session before mounting the scene. The loopback build substitutes ops/local-login.js only. server/cloud.mjs verifies RS256 signatures with cached Google JWKs, expiry and project claims. Account lookup checks disabled and revoked tokens. server/domain.mjs checks invited/{uid} on every request. Anonymous visitors see the public shell. Pending and revoked accounts receive denial. Approved players use their own profile. Staging users also need the tester allowlist. Only a recent active owner can use admin. Profile creation occurs transactionally at selection to preserve the locked profile invariant. Real popup, redirect, linked-provider flows, restricted API key support, key rotation and revocation timing need staging tests.

## P03 · Firestore — emulator pass, migration blocked

The additive contract retains users/{uid}, integer stage arrays, unpadded answers/{n} and A01–B85. New profiles carry schemaVersion 1, seasonId 2027 and a monotonic revision. The API owns days, wallet/main, ledger, items, collectibles, activities, snapshots/main, commands and recoveries. UTC ISO strings carry new server times. IST dates name recovery records. Candidate rules deny every direct client operation, including admin. Server IAM is independent. Current operations use direct document IDs. Index exemptions cover answer text, checkpoint boards, push ciphertext and prompt text. The due-work query index is pending scheduler selection. ops/manifest.mjs verifies the immutable raw bank digest. ops/recovery.mjs inspect is a read-only consistency check. Contradictions quarantine, legacy schema awaits review. No automatic backfill, live writes or historic balance guesses.

## P04 · State ownership — partial

overlay/src/sync.js scopes the session and outbox to one UID. The adapter uses canonical profile, keys, completion, wallet and recovery fields. main.js holds React display state. world.js owns transient frame state. The original per-UID preference and puzzle keys remain readable. Unknown migrated state remains on the old origin. Device-only flags, diary, side games and customization still have multiple state producers. A complete migration adapter and live server event subscription remain open.

## P05 · Save and resume — core locally verified

Journey, entrance, stage, puzzle, answer, activity and purchase commands use revision checks, idempotency keys and payload MACs. Before retries the browser checks commands/{id}. A UID-scoped IndexedDB queue retains pending writes. Answer retention prompts for consent. Unsubmitted drafts stay in memory. Sync reviews pending commands, including discard. Reconnect refreshes the canonical state. Checkpoints capture dirty preferences, board and safe Cherry pose every 45 seconds with page hide and transition attempts. Other worlds restore by stage. The checkpoint is best effort on sudden close. Stale writes are rejected. A refresh may be needed to see another device's changes. Real multi-device recovery and draft reconciliation under simultaneous edits remain open.

## P06 · Calendar and branch — local pass, policy pending

Server time determines 1 January 00:00 IST through 27 March 00:00 IST exclusive. The stable choice wins a race. Repeated locks return the existing branch. A prior incomplete stage requires one of five reservations and at most one per IST date. No automatic late start. New post-season progress is held pending approval. Saved history survives. The client refreshes on reconnect or midnight and the server rechecks each command. Staging date override is intentionally absent. Only loopback simulates time.

## P07 · Challenges and economy — core locally verified

The API validates legal rotations and fixed tiles, connected network, exact mirror locations and all beams, then the six-digit check in order. A five-guess round can restart. Hints remain client display timers. A verified key gates one prompt from the selected bank. Text is nonblank, up to 12,000 UTF-16 units and preserved without emotional scoring. An atomic transaction records the answer, completion, receipt, ledger and wallet. Three stars per submitted response and one gem every seventh completion follow the original merge policy. The catalog computes item and mystery prices and eligible gifts. Unverified activity and side-game rewards cannot mint server currency. The existing correctness-based cooldown has no target in the free-text flow. Confirm before any policy change.

## P08 · World integration — partial

See EXISTING_FEATURE_INVENTORY.md for the catalog. Six worlds, 22 registrations across Cherry, Strawberry and Love, and 11 Valley stops were retained. Every registered activity exercised the start, timed finish and repeat path in domain tests. Stamps use world:id. Cancellation clears the pending client session. Stage validation and walkable terrain protect checkpoints. The renderer also checks obstacles on restore. The other three worlds have no registered activities in that catalog. Token hunts, private wishes, customization, nested room games and Valley discoveries still need complete device-to-cloud reconciliation. Stamps are decorative. Timed sessions alone cannot prove a physical visit.

## P09 · Owner tools — partial

site/admin and POST /api/v1/admin provide recent-owner checks, exact UID metadata, eight-day pages, JSON export, preview and confirmation for invite, revoke, checkpoint repair and bounded ledger corrections. Corrections require a reason, invitation and profile revisions, and produce immutable audit entries. Compensate with a new adjustment. No general editor. The panel excludes private text. Email search, broader history, inventory repair, audit pagination, CSV, provider metrics and policy-dependent emergency operations are pending. No self-promotion or browser journey switch.

## P10 · PWA and notifications — partial, delivery disabled

The /play/ worker caches a small shell then static assets on demand, keeps the prior compatible cache and excludes APIs. The old root worker retirement script needs a controlled migration test. Maskable icons are included. Foreground reminders remain. Web Push is a proposal. Encrypted subscription storage, opt-out, short leases, retry and invalid endpoint handling are implemented. The proposed daily and 11:11 IST schedule is tested as pure logic. No sender, approved scheduler, real device enrollment or birthday/missed-day jobs. iOS web push requires supported OS and Home Screen installation. Delivery is best effort.

## P11 · Performance — open

The candidate defers princess loading until authorization, avoids eager worker download of all models, reuses a pet vector and bases adaptive quality on actual elapsed time. No artwork was removed for speed. Software-rendered browser timings do not meet a smooth-device acceptance bar. Hardware performance, normal-motion intro, ten swaps, memory pressure, recovery from context loss, visual comparison and a long soak remain required.

## P12 · Backup — isolated drill pass, live blocked

Local AES-256-GCM snapshots use a random salt and nonce, scrypt and integrity checks. A synthetic profile with an immutable answer and wallet was restored into a second emulator namespace. The tool checks document counts, hashes, stage pairs, reservations and wallet consistency. It does not crawl a live database, restore Firebase Auth or capture the worktree. See OPERATIONS.md before approving any migration.

## P13 · Hosting — prepared, external setup blocked

The site, redirects, security headers, function route and environment template are present. A manual protected CI example is supplied as an inactive template. Review inline CSP allowances, alternate host protection, rate limiter support, OAuth domain and secret binding parity. No account, repository, registrar or DNS changes.

## P14 · Search — prepared, indexing held

Landing, privacy and support include public-only metadata. Sitemap contains those paths only. Generated pages remain noindex for review. Production indexing needs public copy and consent approval. Access control stays independent of robots directives.

## P15 · UAT — NO-GO

Local regression, API, browser and emulator results are documented separately. Blocking defects include unverified live identity and IAM, partial migration, incomplete cloud coverage and unproven recovery at production scale. Additional device and workflow tests are listed in APPROVAL.md. No owner sign-off.

## P16 · Launch — not executed

A launch and incident runbook is provided. Deployment timestamp, live build, domain, rules and database revision, smoke results and on-call contact are all unset. Require separate explicit launch authorization after P15.

## P17 · Operations — proposed, no background jobs

The private export command is scoped to recently authenticated owners of completed answers. The game preserves confirmed progress after the campaign. No extra days, new Memory World or certificate content were created. Confirm continued exploration, missed-day treatment, retention and long-term hosting. Monitoring, reminders and backup jobs have not been scheduled.
