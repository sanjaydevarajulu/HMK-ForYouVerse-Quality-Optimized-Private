# 03 CURRENT ARCHITECTURE

Her Magical Kingdom · Phase 0 · 17 December 2026 · Source audit

[Report index](01_PROJECT_AUDIT.md) · [Next](04_PROPOSED_PRODUCTION_ARCHITECTURE.md)

## Current dependency and control flow

```mermaid
flowchart TD
 A[index.html import map] --> B[React LoginGate]
 B --> C[Firebase Auth popup or password]
 B --> D[Loopback QA]
 C --> E[App and awakening gate]
 D --> E
 E --> F[UID-scoped browser state]
 E --> G[journey-store]
 G --> H[Firestore and security rules]
 G --> I[Local sandbox only for QA]
 E --> J[mountWorld and film]
 J --> K[Three.js WebGL canvas]
 E --> L[ExpertGame then PersonalQuestion]
 L --> G
```

**Runtime.** package.json pins React and React DOM 19.0.0, Three.js 0.180.0, Firebase 11.10.0, esbuild 0.25.12 and rules testing 4.0.1. public/index.html uses native modules, an import map and local vendor files. Firebase modules load from gstatic on demand. tools/vendor.mjs is build tooling. The main game is static JavaScript with React elements, no server rendering or checked-in production API. Python tooling is local only.

**State.** public/src/main.js:49–90 initializes hooks from scoped storage and legacy state. A one-second clock updates eligibility and events. App owns navigation, settings, rewards and panels. An awakening object drives a mutable profile, in-flight flags, review state and audio. The schedule at lines 173–174 uses cloud completions and recovered flags with empty attempts. Life and cosmetic views also consume merged local state. Unmount clears the draft Map. currentStage is both a navigation pointer and an automatic successor. A late network response can overwrite its more recent meaning.

**Authority.** login.js requests persistence before sign-in. journey-store.js connects via the authenticated Firebase SDK, server reads and transactions. Lookup → create locked profile or restore → ready gate → playable → introSeen. Grant, recover and answer are separate operations. Answers require a paired profile update. rules.js still exports a correctness-based submit and cooldown branch. PersonalQuestion uses free text and Firestore instead. Restoring the old correctness penalty would change gameplay. Old files puzzles.js, puzzle-ui.js, rigged-princess.js, regency-gown.js and royal-head.js were outside the simple relative module graph from main.js. Keep them until dynamic consumers and caches are checked.

**Rendering.** main.js:244–304 mounts and disposes a world on navigation and sends incremental state changes. world.js creates one renderer, orbit controls, lighting, optional postprocessing, asynchronous GLB loaders, a terrain spline and activity groups. Its animation loop updates traversal, park, garden, camera, film, rig and effects. An active film overrides normal follow. Standalone QA is a separate bundled entry. Current costs include eager avatar preload, numerous draw calls, per-frame scene changes, full cache installation and path planning. Old performance samples in docs/PERFORMANCE.md predate V2. No current GPU throughput was inferred.

**Stores and trust.** The UID prefix, two historic game keys and 85 puzzle slots are defined in account-storage.js:2–7. Backup JSON copies browser state and puzzle records. Personal Firestore answers are not part of that backup. Cloud-stored key proof, profile fields, answer and seed paths appear in 06. No application IndexedDB queue, durable draft journal, device conflict log or backend-controlled ledger exists. The service worker caches static resources on installation. Remote Firebase SDK modules, personal data and authenticated requests cannot be assumed available offline.
