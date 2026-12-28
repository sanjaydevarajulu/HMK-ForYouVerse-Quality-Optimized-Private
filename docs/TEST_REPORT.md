# Reproducible Phase 0 baseline and recovery record

17 December 2026 · /workspace/v123 · Node v24.22.3 · pre-existing dependencies · no install

## Results

|Run|Outcome|Scope|
|---|---|---|
|npm test → tests/gate.mjs|Passed|Gate timing and skip, failed write and retry, double confirm, A/B, UID separation, legacy import, backup isolation, 170 original records and dates, 85 proofs, simulated 255 stars and 12 gems.|
|npm test → tests/v123.mjs|Passed|Camera paths at aspect ratios 0.45, 0.78, 1, 1.67 and 2.3. Peak sampled rotation 116 degrees/s and maximum speed 30.87 units/s. Rig tiers 14,652 / 27,616 / 61,904 triangles and 50 joints. Numeric tests, no device FPS result.|
|npm test → tests/regression.mjs|Passed|85 engineering transitions, keys, gating, QA, IST, legacy cooldown helpers, recovery, stamp idempotence and hunts.|
|npm test → tests/package.mjs|Passed|Syntax, 129 public files, bank and original rig hashes, question isolation and 123 unique local precache entries. Does not test secrecy of puzzle verifiers.|
|node tests/valley.mjs|Passed|11 terrain routes, water boundaries, both arches, deck, maze path and movement away from Petal Gate.|
|python3 -B tests/live.py against tools/local.py|Passed with warnings|Actual local game in Chromium with SwiftShader at 640×390, low graphics, reduced motion, live animation loop. Built-in QA session selected Journey B, confirmed and reached one canvas with controls returned. Active hmk-phase4b-sakura-valley-v123 cache had 123 entries, no URL containing private, and royal-flight.js present. Offline root loaded login shell without a QA link.|
|Diagnostic asset reads|Passed|Fresh loopback Chromium context retrieved all seven models online and again with browser offline via its active worker. All 14 responses were HTTP 200 with lengths matching disk. Binary headers, declared lengths and mesh records were also checked.|
|Package and checkpoint integrity|Passed|Previous Cloudflare ZIP matched all 129 public files. Git bundle verification and all 396 working file SHA-256 checks passed.|

**Warnings.** The first live pass logged net::ERR_ABORTED for nature/tree_oak, nature/tree_default, nature/tree_detailed, forest/tree-high, town/lantern, town/wall-door and nature/flower_redA under public/art/kenney with .glb extension. Independent successful retrieval rules out missing files in this baseline. It does not prove why the original requests stopped or that all seven appeared in the scene. The forced offline portion logged expected network failures for Firebase app and auth modules on gstatic. A cached login shell is not authenticated offline play.

No automated suite failed. No physical phone, full uninterrupted 60-second sequence, hardware GPU, production login, deployed Firestore, real FCM, Search Console, full cross-device persistence or production recovery verification. The local QA harness exercises a sandbox. No live accounts, cloud data or actual answers were used in the browser. tests/cloud.mjs was not rerun. There was no verified disposable emulator available in the inspected project and cache paths. Do not target production. Historical emulator evidence is recorded separately in docs/TESTING.md.

## Reproduce the local run

Use the project root with the locked toolchain and Python Playwright plus Chromium available. This workspace already had dependencies. On a fresh isolated checkout prepare npm ci only after verifying the lockfile. Run the first block and leave the loopback server running for the second terminal.

```sh
npm test
node tests/valley.mjs
python3 -B tools/local.py 3122
```

```sh
python3 -B tests/live.py
```

Stop the local process after the run. For the diagnostic, start a fresh browser context at /?qa=1 on loopback, wait for navigator.serviceWorker.ready and controller attachment, fetch each named model and compare byte lengths to disk, set the context offline and repeat. Do not request production credentials. The baseline server processes for this pass were terminated after testing.

## Private source checkpoint

Stored outside web and Git roots under /workspace/HMK-Phase0-Private-Checkpoint with owner-only permissions. This local point-in-time copy contains private data. Do not publish it or use it as a release ZIP. It is neither independently offsite nor encrypted by this procedure.

|File|Coverage|
|---|---|
|history.bundle|Complete reachable local Git history and refs. HEAD 2a6b3ab4317ecaf40768f58f2fbfce85f0034ce3.|
|worktree.tar.gz|396 regular files including uncommitted V2 work, ignored local content and earlier architecture reports. Excludes .git and external node_modules link. SHA-256 1b3798dcf88e781b77ba7da2c98b21da67290460b8a457464b5cd7d89ea68cc0.|
|manifest.json|Relative file names and SHA-256 digests for all 396 entries.|
|git-status.txt|Pre-audit working differences and untracked paths. No stash or reset.|

For recovery, verify the archive hash first. Clone history.bundle to a new private empty directory using git clone and verify HEAD. Overlay the trusted worktree archive only there, compare all manifest digests and check Git status against the baseline. Reinstall the pinned dependencies separately, rerun the tests and inspect differences before considering replacement. Never extract over active work or deploy private files. No Firebase records, Auth accounts or browser profiles are backed up by this source checkpoint. A real cloud restore rehearsal remains required.

**Restore verification performed.** Cloned history.bundle into an isolated private verify-restore folder and extracted the worktree there with the data-only archive filter. HEAD, all 396 original SHA-256 values and the full git status --porcelain=v1 -uall output matched the captured baseline. Compared all originals in the live project again. No original file changed. This validates local source recovery only.
