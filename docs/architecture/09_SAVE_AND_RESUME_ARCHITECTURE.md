# 09 SAVE AND RESUME ARCHITECTURE

Her Magical Kingdom · Phase 0 · 17 December 2026 · Planning only, pending approval

[Report index](01_PROJECT_AUDIT.md) · [Next](10_SECURITY_ARCHITECTURE.md)

## Two distinct promises

A checkpoint can recover movement or a board locally. Only a server receipt confirms a key, answer, reservation, claim or purchase. Show separate states for saved on device, syncing, saved to account, conflict and storage unavailable. Never promote the first to the third without an acknowledgement.

### Existing compatibility surface

Preserve hmk-account:{uid}: plus hmk-qa-expert-all85-v1, hmk-qa-expert-level1-v1, hmk-expert-level1-v1 and hmk-expert-all85-v1-level-{2…85}. Keep hmk-backup-v1 import and the valley-butterfly and valley-cave flags. QA v122-local-practice is isolated. See account-storage.js, expert-ui.js:10–16, royal-backup.js, journey-store.js sandbox and sakura-valley.js. Browser origin changes isolate storage. A new apex cannot read an older Pages origin. Require an explicit export on the old trusted origin and reviewed import bound to the authenticated owner. Never erase originals during migration.

### Proposed client journal

- Versioned IndexedDB with compound keys by environment, project, UID, season and slot. Separate stores for snapshots, acknowledged revisions, pending commands and optional encrypted drafts. Browser Auth persistence stays SDK-managed. No raw token, privileged response, solution or bulk question cache in the game stores.
- Persist a valid board on meaningful moves, with a short debounce and immediate flush on stage transition, blur and visibility loss. Aggregate movement to safe checkpoints on stop or world change. Upload changed slots after about 15–30 seconds of inactivity or a stable transition. Never upload every frame. Treat pagehide as best effort. Replay after focus, reconnect or explicit Retry without depending on background sync.
- Atomically write a pending record and local snapshot before dispatch. The record contains request ID, schema, user epoch, stage, expected revision, command type, safe payload reference, creation time, attempt count and next retry. Keep server-side effects out of local save data. Coalesce superseded camera updates only. Use a per-user leader with expiring lease across tabs and unique server receipts across devices.
- Keep personal drafts in memory by default. Offer device-only private recovery only by opt-in with a reviewed encryption and key-management scheme. Without a protected key, make loss-on-close explicit. A saved checkpoint does not promise recovery of an unsent answer. Never submit a draft automatically without the player’s confirmed intent. Clear after committed result or user discard. Suppress background preview text.
- Retry transient errors with jittered exponential backoff, bounded attempts and manual retry. Pause on authentication or validation errors. Confirm ambiguous commit before resending. On a 409 fetch the canonical profile. Do not silently drop a second distinct draft. Avoid overwriting a newer checkpoint on another device. Cancel all work on account epoch mismatch.

|Concurrent change|Resolution|
|---|---|
|Two different A/B choices|First committed create wins. Restore winning branch.|
|Two answers for a day|Immutable first submission. Preserve the unacknowledged text privately for review.|
|Board changes on two devices|Prefer the higher verified trial. If tied and divergent offer a board choice after validating both. Never merge tile arrays.|
|Old backup contains more stars|Keep evidence, require reconciliation. No balance inflation from imports.|
|Stamps, items and spending|Union only verified unique events. Recompute balance from ledger.|
|Location in ride, hidden cave or invalid pose|Use validated ground near the saved stage with default camera. Never resume timed rewards by client clock.|
|Wrong date or offline midnight|Cache no future content. Show pending status, require time refresh.|
|Storage full, blocked or evicted|Warn before navigation. Retain in memory while possible and allow online saves. Restore last server checkpoint on restart.|

### Restore order

Verify identity → obtain server snapshot → validate schema and revisions → reconcile pending receipts → restore settings → select last safe unlocked stage or current eligible day → derive world from rules.js boundaries → wait for rig, controls and collision geometry → return transition → enable input. Keep last visited location distinct from last completed and next daily stage. Offer the current mission if a stale visit points elsewhere. After season end retain exploration, the original recovery policy and verified rewards. Export and restore tests must prove migration twice is harmless.
