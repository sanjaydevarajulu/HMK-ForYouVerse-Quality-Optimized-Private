# 14 COST ESTIMATION

Her Magical Kingdom · Phase 0 · 17 December 2026 · Planning only, pending approval

[Report index](01_PROJECT_AUDIT.md) · [Next](15_RISKS_AND_DEPENDENCIES.md)

## Spending decision

**Authorized additional spend is ₹0.** No purchase, paid domain, billing link, Firebase Blaze, paid backup or upgrade is assumed. Engineering time is estimated separately in 12. No current provider price or account quota was queried. The following are planning assumptions to verify against owner consoles before approval, not quotes.

|Component|Proposed cost guard|Constraint and fallback|
|---|---|---|
|thewish4u.in|₹0 incremental only if already held and usable|Registration, renewal and taxes depend on provider. Ownership unknown. A new domain is a hard dependency for the apex and remains on hold.|
|GitHub private repository|Use existing free allowance|Cap CI minutes, short artifact retention and media size. Check availability of required private branch protections. Use manual reviewed releases if needed.|
|Cloudflare Pages|Free static plan subject to current terms|129 files and about 11.15 MB uncompressed today. Largest princess tier about 4.14 MB. Verify file size, build and custom-domain limits.|
|Pages Functions and scheduled Worker|Free allocation only|Check shared request, CPU, subrequest, secret and trigger limits. Firestore transactions, ID verification and signed token exchange need a measured feasibility run. Disable optional work before quota exhaustion.|
|Firebase Authentication|Google and existing supported sign-ins on current free tier|Verify project status, OAuth consent and quotas. No paid SMS or Identity Platform upgrade.|
|Firestore Spark|Use one eligible free database, bounded reads and writes|Verify storage, transfer, transaction retries, rules reads and free allocation reset timezone. Avoid polling and broad listeners. Never enable billing as a recovery action.|
|Push|Standards-based Web Push only if supported|Free scheduled delivery must be proven. Otherwise foreground experience only.|
|Backup|Existing secure encrypted storage and operator time|Managed backups and exports may require billing. Use bounded logical copies within free limits. If no suitable second copy exists, recovery gate is blocked.|
|Search and observability|Owner verification and redacted, capped operational metrics|No paid monitoring, ads or analytics dependency.|

## Capacity model

Assume one active player completes one stage in one session per day. An illustrative budget per player-day is 20 dynamic calls, 75 document reads and 35 writes. This covers session, eligibility, accepted trials, 4 checkpoint batches, answer, ledger, claims and receipts with limited contention. It excludes retries, repeated devices, rich side-game sync, admin work, rules amplification, egress and backup reads. Count actual transaction operations in staging.

|Daily active players|Calls/day|Reads/day|Writes/day|Reads over 85 days|Writes over 85 days|
|---:|---:|---:|---:|---:|---:|
|1|20|75|35|6,375|2,975|
|10|200|750|350|63,750|29,750|
|100|2,000|7,500|3,500|637,500|297,500|

Illustrative planning ceilings of 50,000 reads/day, 20,000 writes/day, 1 GiB database and 100,000 Worker requests/day are **unverified assumptions**. Apply the smaller current provider quota. At 100 players, 2× traffic plus a 30,000-document backup would reach 45,000 reads that day. A full export of all retained receipts could exceed the entire free budget. Budget backup reads by measured document count before promising an interval. Do not align business dates to quota reset time.

At 3 KiB average answer text, 85 answers use 255 KiB per player before indexes and metadata. Tamil and maximum-length answers may be materially larger. At 100 players, 2,975 retained writes per player at 1 KiB each would represent roughly 291 MiB if each created a distinct record. Overwrites, indexes and event sizes change that substantially. An uncached full static download is about 11.15 MB before transfer compression.

Set internal thresholds at 50% for investigation, 75% to reduce optional sync and 90% to pause optional jobs. Reserve capacity for answer commits and receipts. If exhausted, preserve drafts, expose service status and retry after reset. Never imply an uncommitted result is saved. Re-estimate with actual invite count and measured operations after P1.

Provider checks for the owner include [Firestore quotas](https://firebase.google.com/docs/firestore/quotas), [Firebase pricing](https://firebase.google.com/pricing), [Pages limits](https://developers.cloudflare.com/pages/platform/limits/), [Workers limits](https://developers.cloudflare.com/workers/platform/limits/) and [GitHub billing](https://docs.github.com/en/billing). These are verification references, not live price evidence.
