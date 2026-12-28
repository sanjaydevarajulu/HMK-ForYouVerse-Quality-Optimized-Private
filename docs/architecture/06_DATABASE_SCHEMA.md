# 06 DATABASE SCHEMA

Her Magical Kingdom · Phase 0 · 17 December 2026 · Planning only, pending approval

[Report index](01_PROJECT_AUDIT.md) · [Next](07_AUTHENTICATION_FLOW.md)

## Current Firestore model

Source of truth for this description is firestore.rules:4–77, public/src/journey-store.js:7–94 and tools/seed.mjs:6–38. Existing records in a live project were not inspected.

|Document|Current fields and contract|
|---|---|
|invited/{uid}|enabled boolean, privileged seed. Used by rules for membership.|
|users/{uid}|uid, journey A or B, locked true, chosenAt and updatedAt server timestamps, introSeen boolean, currentStage 1–85, completedStages and completedDays, recoveries and recoveryDays, keys, later proof. Arrays append in matching order.|
|users/{uid}/answers/{day}|Unpadded decimal ID, uid, journey, questionId, day integer, text nonblank up to 12,000 per rule, submittedAt. Create with completion. No client edits or deletes.|
|questions/{A01…B85}|id, day, date, title, question, journey. Individual eligible reads only.|
|solutions/{day}|Code string for each of 85 days. No client grant to read this collection. Equivalent values also appear in client code.|

## Proposed additive schema

Keep the UID and day IDs. Use the existing user document for compatibility through migration. Every authoritative timestamp is UTC. A calendar date is a YYYY-MM-DD IST date, distinct from the integer campaign day. Path variables come from verified identity or validated enums. All authorization and writes below are server-side.

|Path|Fields, indexes and invariants|
|---|---|
|invited/{uid}|enabled, disabledAt?, updatedAt, revision. Check on every protected operation including replays.|
|roles/{uid}|role set, active, changedBy, version, changedAt. Owner bootstrap outside player UI. No implicit email-based privilege.|
|users/{uid}|Preserve existing fields and immutable journey. Add schemaVersion, revision, seasonId, lastVisited, lastAccepted, migrationState. Retire raw proof after controlled transition. Keep ordered arrays bounded to 85.|
|users/{uid}/days/{n}|challengeVersion, circuitAt?, opticsAt?, codeAt?, keyAt?, completedAt?, recoveryDate?, firstStartedAt, revision. Null until confirmed. Trial order invariant, one key per day.|
|users/{uid}/answers/{n}|Retain existing shape and exact text. Add bankVersion on new records. No text indexing, no analytics, no default admin read.|
|users/{uid}/recoveries/{IST-date}|stage, reservedAt, requestId. Unique date and stage enforced in transaction with profile count. No expiry without approval.|
|users/{uid}/snapshots/{slot}|version, baseRevision, updatedAt, stage, safe pose or checkpoint, world, settings, bounded board state, hint elapsed. Separate slot per puzzle and main summary. Exclude drafts, codes and history beyond size limit.|
|users/{uid}/wallet/main|stars, lifetimeStars, gems, revision, reconciledAt. Nonnegative integers. Derive lives from approved reservations.|
|users/{uid}/ledger/{eventId}|immutable kind, sourceRef, amount deltas, committedAt, revision. Stable IDs such as completion-07 and claim-weekly. Unique occurrence for repeatable events.|
|users/{uid}/items/{id}|ownedAt, acquisitionRef, equipped. Validate catalog and required stage on purchase. Forms and equipment references in summary.|
|users/{uid}/collectibles/{id}|stamp, diary, symbol, discovery, gift or capped daily side-game record. Include world, source, IST date where relevant. Never store wish text here.|
|users/{uid}/commands/{requestId}|operation, payload MAC, result reference, revision, receivedAt. No plaintext responses. Retain through supported retry window. Permanent effects also have stable business IDs.|
|questions/{id}, challenges/{version-day}, solutions/{version-day}|Private, immutable versioned prompt metadata, trial parameters and solution verifiers. Freeze a bank version per season, use a versioned collection on subsequent revisions. No client bulk read.|
|subscriptions/{randomId}|uid, encrypted endpoint and keys, optInAt, timezone, enabled, nextDueAt, failureCount. Remove on unsubscribe or invalid endpoint.|
|deliveries/{event-device}|dueAt, leaseUntil, attempts, status, lastErrorClass. Deduplicated, short retention.|
|audit/{id}|actor, role, operation, target reference, requestId, outcome, time, safe reason. No tokens, text or solution.|
|releases/{id}|commit, rules hash, schema version, bank digest, schedule, rollout state. No credentials.|

Index only observed query shapes. Most operations use document IDs. Proposed composites are subscriptions(enabled,nextDueAt), audit(actor,time descending) and collection-scoped ledger(kind,committedAt descending). Exempt text, binary keys, snapshots and large arrays from unnecessary indexing. Use bounded pages with cursors, no public list. Limit application snapshots to 64 KiB initially and split before growth. Estimate indexes, read amplification and storage in staging.

## Transaction and migration rules

Answer transaction reads membership, command, profile, eligible day, key, question metadata, wallet and existing answer before writing. Atomically create the answer, append completion pair, award once, advance revision and record receipt. Never overwrite a committed answer. Recovery writes the unique date record, reservation arrays, revision and receipt together. Purchases debit and grant in the same transaction. Handle contention by retrying from fresh reads.

Take a consistent backup and freeze legacy writes. Dry-run checks require matching array lengths, unique stage numbers, valid journey, UID and one answer per completion. Map completedDays from campaign day including post-season recovery dates. Quarantine contradictions. Do not synthesize missing responses. Backfill with deterministic IDs, reconcile local-only purchases with owner review, compare per-UID counts and digests, and rerun with zero changes. Leave old arrays readable until a verified rollback boundary. Set explicit retention periods with the owner before collecting production data.
