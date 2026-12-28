# 08 API ARCHITECTURE

Her Magical Kingdom · Phase 0 · 17 December 2026 · Planning only, pending approval

[Report index](01_PROJECT_AUDIT.md) · [Next](09_SAVE_AND_RESUME_ARCHITECTURE.md)

## Proposed contract

Use JSON over HTTPS under /api/v1. Use verified UID from the bearer token. Mutations carry a random Idempotency-Key and expected revision where state-dependent. Return requestId, serverTime, businessDateIST, revision and the smallest canonical delta. No personal text in URLs, traces or receipt payloads. Enforce schema allowlists, bounded arrays and JSON content type. Start with 64 KiB request ceiling plus a separately reviewed bounded backup workflow. Answers enforce the existing nonblank and 12,000 limit without trimming the stored text. Test Unicode length consistently across React and server.

|Method and path|Authority, transaction and result|
|---|---|
|GET /session|Verified invitation, server calendar, minimal player state, allowed capabilities. Distinguish absent profile from outage.|
|POST /journey|Create-only A or B with server time. Replay returns same result. Different winning branch returns conflict and authoritative journey.|
|POST /entrance/seen|Monotonic after playable signal. Duplicate is safe.|
|GET /resume|Summary, latest safe checkpoint and revisions, no bank or history dump.|
|PUT /checkpoints/{slot}|Compare revision, bounded non-economic fields, reject invalid world/stage/coordinate. Return canonical revision.|
|POST /days/{n}/recover|Past, incomplete, not reserved, budget left, unique IST date. Reserve once.|
|POST /days/{n}/begin|Validate day and locked profile, pin puzzle version, return circuit layout with public parameters only.|
|POST /days/{n}/trials/{kind}|Allow circuit, optics, lock in order. Validate topology and endpoints, all required beams and allowed mirrors, then six-digit value on server. Return next safe challenge or key. Keep correct values private.|
|POST /days/{n}/round|Reset exhausted code round, keep elapsed hints and solved predecessors. Enforce abuse throttles independently from gameplay retries.|
|GET /days/{n}/question|Recheck eligibility, day key and matching branch. Return one prompt and version. No-store.|
|POST /days/{n}/answer|Only after review. Immutable create and atomic award, completion and receipt. Conflict returns status, never a second award.|
|GET /commands/{id}|Resolve uncertain response for current UID. Return reference and revision.|
|POST /activities/{id}/finish|Validate catalog, active session, duration, world, token evidence and applicable cap. Issue stamp once. Decorative visits cannot mint stage keys.|
|POST /side-games/{type}/events|Bounded session evidence, server seed and clock, replay score where possible. Unverified side game results remain cosmetic until server checks exist.|
|POST /rewards/{id}/claim, /shop/{id}/buy|Server computes prerequisites, balance, cap and unique event. One atomic debit or credit.|
|PUT /avatar, PUT /diary/{id}|Validate ownership, form, stage and symbol. No wallet changes via checkpoint.|
|PUT /push/subscription, DELETE /push/subscription|Opt in or remove one verified device, restrict endpoints and prevent duplicate registration.|
|GET /admin/status, GET /admin/audit|Separate roles, redacted health and cursor-based activity only.|
|POST /admin/invites, POST /admin/disable, POST /admin/reconcile|Recent privileged session, reason, scoped target, confirmation, immutable audit. No journey switch, answer editor or general DB proxy.|

Use 200/201 only after commit, 400 for malformed input, 401 invalid auth, 403 denied or locked, 404 unavailable resource, 409 stale revision or immutable conflict, 422 invalid trial, 429 with Retry-After, 503 on unavailable dependency. Do not reveal private document existence to outsiders. A lost ACK reuses the same request ID. Same key and different payload fails. Store keyed digests for sensitive requests. Read membership inside the consistency boundary, then command receipt and current domain documents. Re-evaluate time on retry. Never call notification providers inside retried transactions.

Example sequence for a connection failure — answer submitted at 23:59, commit succeeds, response lost. On reconnect ask for the command receipt first. If found, apply its recorded result even after midnight. If absent, re-evaluate current entitlement. Preserve the draft and offer an eligible recovery. No fabricated backdating or optimistic victory.

Limit body size before parsing, use per-operation throttling, rotate signing material, enforce short timeouts and test SDK-free Firestore REST handling including integer encodings and transaction contention. Endpoints here are proposals, none are live.
