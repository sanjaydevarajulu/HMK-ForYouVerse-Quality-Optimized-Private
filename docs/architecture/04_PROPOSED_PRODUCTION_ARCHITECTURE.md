# 04 PROPOSED PRODUCTION ARCHITECTURE

Her Magical Kingdom · Phase 0 · 17 December 2026 · Planning only, pending approval

[Report index](01_PROJECT_AUDIT.md) · [Next](05_FOLDER_STRUCTURE.md)

## Recommended design

Retain the existing static React/Three.js application. Put the game at https://thewish4u.in/play/ and a public, non-personal introduction at /. Serve /admin/ and /api/v1/* on the same host. The custom domain is a target pending ownership. Firebase OAuth, Google and push-provider endpoints remain third-party network dependencies. One branded origin does not eliminate those dependencies.

```mermaid
flowchart LR
 R[Private GitHub] --> Q[Allowlisted artifact and tests]
 Q --> P[Cloudflare Pages]
 P --> S[Public landing]
 P --> G[Game and admin shells]
 G --> F[Firebase Authentication]
 G --> I[UID-scoped IndexedDB journal]
 G --> A[Pages Functions API]
 A --> V[JWT verifier and invitation policy]
 V --> T[Domain commands and transaction boundary]
 T --> D[Firestore Spark via REST]
 W[Optional scheduled Worker] --> T
 W --> N[Web Push]
 B[Isolated backup operator] --> D
```

### Decision record

1. Use Cloudflare Pages Functions on the free allocation for trusted commands. Keep the client renderer, camera rails, art and responsive components. Isolate engine calls behind the existing mount/update/dispose boundary. Save events originate from state transitions, never the render loop. Route only dynamic requests to Functions. Maintain an independent feature-off response for writes.
2. Keep Firebase Google popup and linked sign-ins unchanged. Send short-lived Firebase ID tokens per request. Validate on the edge using standards-based cryptography, cached Google public keys and project-bound claims. Resolve invitation and role with server data. Supply a dedicated narrowly authorized server identity for Firestore REST. Do not assume the Node Admin SDK runs unchanged on the edge. Test the actual runtime, RS256 verification, service-account assertion exchange, token refresh and transactions in a disposable test project before selecting it permanently.
3. Firestore remains authoritative. The service identity uses OAuth access tokens and IAM, which bypass Firestore rules. Apply resource ownership and invite checks inside each operation. Deny direct client access to protected paths after coordinated cutover. Never let legacy direct writes and the new ledger authorize the same reward simultaneously. If the edge identity cannot be operated securely at zero cost, keep production gated and preserve the current private rehearsal.
4. Use command receipts and Firestore atomic commits instead of a second database. Store compact snapshots and immutable events. Use IndexedDB only for recovery. Periodic bounded sync replaces any assumption of always-on listeners. Entitlement-changing actions require a confirmed response.
5. Keep content and seeds outside hosting. Use a private, clean GitHub source repository with protected main and required reviews. Keep the real banks in a restricted content workflow. Separate QA, demo and production projects or use local emulation only. No production data in previews.
6. Optional push uses a separately scheduled free Worker with no public route, scoped sending privileges and opt-in subscriptions. Prove scheduled execution, quotas and browser support first. If unavailable, retain foreground events. If push is a required release criterion, defer that release rather than implying parity.
7. Restrict Search indexing to a safe landing page. If the owner prefers total privacy, apply noindex across the site. Indexing and private experience require a deliberate boundary.

## Domain invariants

Use server UTC instants and IANA Asia/Kolkata. Day = floor((serverMillis − 1798741800000) / 86400000) + 1. Day 1 begins 2026-12-31 18:30 UTC. Day 85 ends just before 2027-03-26 18:30 UTC. Never clamp prelaunch to day 1 or post-season to day 85. Stage numbers stay 1–85. Identities, A/B lock and dates are independent of device locale.

Use today or an already reserved past day. Allocate at most five distinct reservations and at most one per IST date. Existing rules permit later use, including after the season. Keep that default until approved otherwise. Finishing a recovered stage does not move the active daily mission forward. Unspent lives, unclaimed gifts and missed days remain distinct. Archive access after the season must not expose unanswered future prompts or silently award the finale. Keep the full 85 completions requirement.

Each day requires the matching circuit, mirrors and six-digit challenge in order. The server checks the resulting board, paths, ordered trial state and code against versioned parameters before issuing the day key. It can validate outcomes, not human intent. Five code guesses per round with restart, unlimited engineering retries, and timed hints are retained. A single nonblank reviewed personal response, including a short opt-out, completes the day. No predefined personal answer, language penalty or emotional rating.
