# Candidate verification · 18 December 2026

Local Linux environment with Node 24.22.3, npm 11.19.1, Python 3.12.14, Chromium 156.0.8078.79 with SwiftShader and Java 21. The private root contains SHA256SUMS. The tested static versions were local 0e61d0ce3696f3df and an inert synthetic staging build dae9e6621b1e6af5. See evidence/local-results.txt and both manifest files. No cloud provider secrets were used.

|Result|Procedure|Observed scope|
|---|---|---|
|PASS · exit 0|sh ops/preflight.sh|npm test, Valley navigation, candidate domain tests, JS syntax, negative builds, deterministic output and module graph.|
|PASS · exit 0|HMK_EMULATOR_JAR=/tmp/hmk-fire.jar sh tests/emulator.sh|Local Firestore only. 48 denied client operations, REST writes and replay, encrypted synthetic profile restored in another emulator namespace.|
|PASS · exit 0|node ops/build.mjs local followed by sh tests/browser-suite.sh in an extracted archive|No node_modules for the app. Three fresh loopback runs with synthetic users. Portrait A cancellation and B selection, landscape controls, public routes, admin view, no API cache, Journey A UI through reviewed multiline answer and victory, refresh, offline queue, lost ACK, account isolation, second context and stale revision.|
|PASS · baseline|python3 -B tests/live.py with tools/local.py on 3122|Legacy rehearsal, reduced motion, single canvas, offline cached login shell. Expected Firebase asset requests failed while offline.|
|PASS · synthetic|node tests/candidate.mjs|Both 85-day schedules and 510 accepted puzzle steps using server fixtures, 12,000-unit limit, nonblank answers, immutable commits, capped gifts, reservations, stamps, role and token checks, malformed request denial, push calculations and encrypted recovery.|
|OPEN · performance|tests/candidate.py|Software-rendered reduced-motion opening through landscape sample. 48.4 s to canvas including scripted choices, 43 animation intervals, p50 266.7 ms, p95 3033.2 ms, 15 long tasks and 3,415,600 resource transfer bytes. Includes transitions. No stable mobile FPS conclusion.|
|BLOCKED|Live Auth, edge IAM, cross-device staging, backup, HTTPS, notifications, SEO and production launch|No authorized provider setup or recipient.|
|NOT RUN|Physical phone GPU, full normal-motion candidate film, ten swaps, all nested activities in browser, PWA upgrade matrix, extended soak, Windows and macOS launchers|Require separate acceptance. No 100% readiness claim.|

The first REST emulator run timed out on the emulator transaction byte-string query. Replacing single GETs with transaction-scoped batchGet resolved it. An initial clean extraction revealed a transitive Three.js dependency in the server terrain import. A terrain-only module and parity check removed that dependency. Full browser rerun passed. The final archive adds handoff docs and logs to that tested source. No reports include player answers.

For development tests use npm ci with the included lockfile on a trusted machine. Practice does not require that step. Browser tests need Python Playwright and /usr/bin/chromium. Provide an approved local Firestore emulator JAR for emulator tests. No provider login is needed. Never run the daily test against persistent or real data. The suite starts temporary local servers itself.
