# 15 RISKS AND DEPENDENCIES

Her Magical Kingdom · Phase 0 · 17 December 2026 · Planning only, pending approval

[Report index](01_PROJECT_AUDIT.md) · [Next](16_PRODUCTION_READINESS_CHECKLIST.md)

## Release risk register

Likelihood and severity are engineering estimates. An unverified dependency is not a finding about the live account.

|Risk and evidence|Likelihood / impact|Accountable owner|Mitigation and stop condition|
|---|---|---|---|
|V105 versus V123 divergence, untracked Valley modules, local dependency symlink|High / critical|Release lead|Reconcile clean build and review manifest. Stop on any missing file or uncertain baseline.|
|Private material packaged beside public assets, tools/package.py|Medium / critical|Release lead|Allowlist dist, scan history, isolate seed jobs. Halt if any prompt, solution, credential or QA path ships.|
|Client-visible proof, advanced-codes.js and rules grant|High / critical|Backend|Require trusted trial verification and reject old direct grants. Hold official progression until verified.|
|Production rules or invited UID differs from source|Unknown / critical|Firebase owner|Read-only comparison under separate authorization and isolated tests. No live rehearsal until confirmed.|
|Privileged edge IAM bypasses rules|Medium / critical|Security lead|Use narrowly scoped identity, server ownership checks and revocation tests. If unsupported, no backend launch.|
|Apex ownership, renewal or DNS not available|Unknown / high|Domain owner|Verify existing domain and records, keep spending hold. No unofficial public substitute.|
|Provider CPU, IAM token exchange or quota unsuitable for free tier|Medium / high|Platform lead|P1 measurement, bounded work, fail closed and retain rehearsal.|
|Legacy origin inaccessible after cutover|High / high|Client lead|Explicit safe export, mapping and validated import before domain switch. Preserve originals.|
|Personal response disappears after reload or conflict|Medium / critical|Client lead|Draft consent, receipts and conflict review. Block if confirmed data can be overwritten.|
|Conflicting timestamps, premature successor, recovered days|High / high|Gameplay lead|Server date and cursor separation. Boundary tests and written owner decision.|
|Gift duplication and local economy drift|High / high|Backend|Reconcile ledger and spending, stable event IDs. No auto-credit on untrusted backup.|
|Backup exists but cannot recover or exceeds Spark quotas|Medium / critical|Recovery operator|Prove a full restoration within approved bounds. No live launch without independent recovery evidence.|
|Old PWA or external SDK outage|Medium / high|Web lead|Safe update, maintenance and last-known local checkpoint. Never grant offline authority.|
|Performance and context loss, VALLEY.md|High / high|3D lead|Device budgets, measured LOD and staged downloads. Reject unrecoverable black screen or lost inputs.|
|Search leaks identifying content or push exposes private text|Medium / high|Privacy owner|Approve public copy separately, no-store, generic notifications and deletion policy. Keep both features disabled until approved.|
|Admin misuse or stolen operator credentials|Medium / critical|Owner|Recent authentication, separate control, audited commands, revocation rehearsal. No raw-answer dashboard.|
|Short timeline, third-party lead time|High / high|Owner|Decide rehearsal versus full release now. No skipping gates for calendar pressure.|

## Decisions requiring owner approval

1. Confirm the authoritative private repository, rightful domain owner and whether public discovery is desirable for a private gift. Zero spending remains binding.
2. Approve the edge/API feasibility phase, isolated Firebase test scope and roles. Do not share credentials in chat. Confirm Google and any existing linked sign-in methods stay usable.
3. Decide prelaunch journey selection versus first-day selection. Preserve only one choice. Decide if the current one reservation per IST date and unlimited later use remains desired after March 26. Decide what a late launch means without changing any records.
4. Keep reviewed free text and unlimited engineering retries with rounds. Document how historic stars, claims, imported saves and actual first attempts should be reconciled. Do not add coins or revive legacy wrong-answer scoring by implication.
5. Approve consent, retention, backup key custody, restore targets, optional wish syncing and whether operator-readable plaintext is acceptable. Choose supported phones and languages.
6. Choose a realistic milestone and staffing. Production activation, billing, deployment, GitHub writes, Firebase changes, migration and DNS cutover each remain outside the Phase 0 decision.
