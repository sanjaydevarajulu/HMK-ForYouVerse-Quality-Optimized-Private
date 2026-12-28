# 01 PROJECT AUDIT

Her Magical Kingdom · Phase 0 · 17 December 2026 · Source audit

**Decision recommended — hold the production release.** Approve a staged security and recovery programme first. The game is playable and already has real server-time and account checks in the supplied rules. There is no evidence in this checkout of an authoritative three-game validator, a cloud wallet or a tested disaster recovery process. A private, owner-tested rehearsal on 1 January is more credible than a commitment to all production requirements by then.

## What was audited

The working tree in /workspace/v123 is the reference. Its Git base is 2a6b3ab with seven modified tracked files and six additional files before this audit. These include the Cherry V2 additions in VALLEY.md. All 129 public files match the sibling HMK-Cherry-V2-Cloudflare.zip byte for byte. The public directory totals 11,154,730 bytes uncompressed. The separate /workspace/Kingdom checkout points to V105 commit 18bbb5d and has an origin. V123 has no configured remote. The live GitHub default branch, visibility, DNS, deployed rules, invitations, seed data, billing and console settings cannot be inferred from these checkouts. Do not release from the older checkout by accident.

Read-only examination covered first-party modules, import reachability, rules, toolchain, assets, test artifacts and packaging. Document 05 enumerates the source tree including ignored private inputs, historical media and reproducible dependencies. No assessment of third-party implementation internals, external penetration test or live service inspection is implied. No deployment, configuration change, dependency installation, account action or application edit was made.

## Ranked findings

|Priority|Finding and impact|Evidence|Acceptance gate|
|---|---|---|---|
|P0|Daily proof establishes knowledge of a client-visible code. It cannot attest to circuit or laser completion.|public/src/advanced-codes.js:1, advanced-config.js:21–25, journey-store.js:13–17, firestore.rules:25–29|API verifies all three states. Direct writes cannot issue keys. Retire old proof and cache paths.|
|P0|Private and deployable artifacts coexist. Building from project root risks exposing the questions.|tools/package.py:18–52, private/oneclick/build.mjs, public/|CI allowlist and actual archive scan, isolated staging and private repository.|
|P0|No independently verified release source, domain authorization, database state, backup or restore evidence.|firebase.json, tools/seed.mjs:25–38, git checks above|Reconcile source, verify provider state, rehearse recovery and perform an invited account rehearsal.|
|P1|A visit can race a completion. The saved cursor can advance into tomorrow after success or point at an older recovery. A stale visit response mutates the current profile.|journey-store.js:19–21, main.js:134–139,158–161, firestore.rules:30–49|Separate browsing and eligibility. Add revisions and a deterministic resume decision.|
|P1|Reconstruction can differ across devices. Merge retains local purchases on one browser, credits missing days at three stars and assumes a first attempt on a new device. Golden Gift depends on that history.|journey-store.js:22–37, royal-rewards.js:11–21|Reconcile once, preserve old entitlements, deduplicate reward events and avoid invented attempts.|
|P1|A recovered date remains eligible indefinitely in rules. The one-per-day check limits reservations. It does not limit previously reserved submissions. Confirm intended meaning before migration.|firestore.rules:10–23, rules.js:4–5|Preserve current reservation rule pending owner decision. Test after day 85.|
|P1|Cross-device answer conflict preserves original but drops the losing draft before the warning. Reload also loses drafts.|journey-ui.js:49–61, main.js:146,157,567–572|Keep a local conflict copy with consent until explicitly discarded.|
|P1|Login needs remote SDK and profile lookup. Navigation cache alone cannot recover a cold offline login.|login.js:8–10, journey-store.js:39–45, public/sw.js:4–6|Separate offline recovery from authentication. Test cold and warm launches.|
|P1|Old startup and rendering data cannot establish a phone performance target.|VALLEY.md, docs/PERFORMANCE.md, world.js:288–291|Collect real device times and memory before sign-off.|
|P2|Seed tool uses import.meta.main and dynamically imports firebase-admin, absent from the package manifest. An older Node process may do nothing or the write path may fail.|tools/seed.mjs:26–38, package.json|Separate pinned admin tooling with explicit validation and protected environment. Never execute as part of public build.|

P0 blocks release. P1 requires remediation or explicit acceptance of a limited pilot. P2 must close before its affected workflow runs. These are source findings and reasoned risks. Tests actually executed are separated in 13.

## Report index

- [02 EXISTING FEATURE INVENTORY](02_EXISTING_FEATURE_INVENTORY.md)
- [03 CURRENT ARCHITECTURE](03_CURRENT_ARCHITECTURE.md)
- [04 PROPOSED PRODUCTION ARCHITECTURE](04_PROPOSED_PRODUCTION_ARCHITECTURE.md)
- [05 FOLDER STRUCTURE](05_FOLDER_STRUCTURE.md)
- [06 DATABASE SCHEMA](06_DATABASE_SCHEMA.md)
- [07 AUTHENTICATION FLOW](07_AUTHENTICATION_FLOW.md)
- [08 API ARCHITECTURE](08_API_ARCHITECTURE.md)
- [09 SAVE AND RESUME ARCHITECTURE](09_SAVE_AND_RESUME_ARCHITECTURE.md)
- [10 SECURITY ARCHITECTURE](10_SECURITY_ARCHITECTURE.md)
- [11 HOSTING AND DEPLOYMENT](11_HOSTING_AND_DEPLOYMENT.md)
- [12 IMPLEMENTATION ROADMAP](12_IMPLEMENTATION_ROADMAP.md)
- [13 TESTING STRATEGY](13_TESTING_STRATEGY.md)
- [14 COST ESTIMATION](14_COST_ESTIMATION.md)
- [15 RISKS AND DEPENDENCIES](15_RISKS_AND_DEPENDENCIES.md)
- [16 PRODUCTION READINESS CHECKLIST](16_PRODUCTION_READINESS_CHECKLIST.md)

**Requested approval** covers the architecture and phase order only. Keep paid resources, public deployment, production credentials, personal data transfer and irreversible migration outside this decision.
