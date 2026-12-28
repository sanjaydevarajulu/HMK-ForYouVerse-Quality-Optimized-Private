# V123 local validation

## Results and scope

| Check | Result |
|---|---|
| Gate and storage | Node covered the explicit states, indefinite selection, cancel, early and duplicate confirm, failed lock, retry, asset hold, separate first and returning profiles, replay seeking, skip and reduced motion. |
| Levels and data | Both approved banks passed 170 ID/date checks. All 85 trial transitions, code proofs, schedule boundaries, recovery, legacy import, rewards and stamp idempotence passed. Source bank SHA-256 remains 3ce593b504a6f991cd987f56e5b9e119ededd58a409a130a46f7ea90e4d911e1. |
| Rig and rail | All three GLBs passed weight, joint index, morph and clip checks. Five simulated camera aspects passed finite, height, travel, rotation and final pose checks using live checkpoint coordinates recorded in V122. Tree distances are approximations. |
| Firestore | The local demo emulator passed the actual rules, simultaneous choices, no switching, invitation, forged progress, privacy and restored login checks. Separate simulated IST day 1 and 85 tests passed for both question banks, including immutable multiline Unicode answers and cross-account denials. |
| Authentication | A browser test used a simulated Google callback and a real local Firestore emulator. It verified name display, successful lock, skip, post-render seen flag, production calendar, account change, local clearing and restoration. Real OAuth, live rules and production cloud data were not exercised. |
| Game loop | In a local Chromium profile Journey B was cancelled before A. A reached Stage 1. The camera and controls were released and the film was disposed. A separate B run covered mute, offline lock failure, double-click, retry, interrupted reload, short return, Dream Swing start/cancel, saved circuit and mirror solutions, manual code entry, multiline review, failed answer, retry, celebration, three new stars and logout. |
| Other world and replay | A saved Love Garden stage 32 profile replayed B in Cherry Blossom. The private inspector paused and sought. A skip returned to the same deliberately offset position and an unchanged profile. Tests also exercised mobile-shaped portrait and landscape canvases. |
| Character | In-game inspection with the medium model covered face and gown details, poses and lighting. The activity controller advanced along the Wish Tree and swing approaches. The measured swing anchor error was zero in the 3.545 s sample. This measures the avatar origin against the bench anchor. It does not guarantee collision-free garment contact in every frame. |
| PWA | A live, unstepped reduced-motion Chromium run activated the V123 worker with 119 entries, selected B, returned controls, found one canvas and reloaded the cached shell offline. Network-only Firebase imports failed as expected while offline. Authentication and the protected journey still require connectivity. |
| Privacy | The package test parses the worker, validates paths and syntax, checks the original rig and bank hashes, and scans every public file for each approved question and the local test name. The public ZIP excludes all private files, credentials, answers and dev tools. Public Firebase web identifiers are required client configuration. |

See the [flight log](results/final-flight.log), [replay](results/replay.log), [interactions](results/interactions.log), [portraits](results/portraits.log), [PWA](results/live.log), [auth](results/auth.log), [rules](results/rules.log) and [Node output](results/regression.log). The last camera pass revises the fast turns from the initial contact sheets. Earlier runs may show browser cancellations for Kenney requests during loading or remounts. Installed fallback scenery stays in place for an asset that fails. The stepped tests block the service worker and log that warning. The separate worker test permits it.

## Reproduce locally

1. Use Node 24 and run `npm ci` followed by `npm test`. These tests use no production credentials. The shipped game has prebuilt vendor files.
2. For the browser tests, install Python Playwright and Chromium. Linux defaults to `/usr/bin/chromium`. Set CHROMIUM for the shared browser helper on a different machine. Start `python3 tools/local.py` in another terminal. Use the project root as the working directory.
3. Run `python3 tests/expedition.py`, `python3 tests/character.py`, `python3 tests/interactions.py`, `python3 tests/replay.py`, `python3 tests/motion.py` and `python3 tests/live.py` separately. Motion encoding needs FFmpeg with H.264. These write fresh captures. For performance run `python3 tests/bench.py` by itself. Stepped captures control the existing game clock through a Playwright-only instrument and do not measure wall-clock playback.
4. For rule tests run a local Firestore emulator for demo-hmk at 127.0.0.1 port 8181 with `firestore.rules`. Run `npm run test:rules`. In a clean emulator with the supplied rules, run `node tests/auth-harness.mjs` and then `python3 tests/auth-browser.py`. The generated local module stays outside public. No real credentials are needed.

## Remaining release checks

Physical phone FPS, continuous full-speed 60-second timing, texture memory on real GPUs, Safari and iOS installation, gyroscope, actual speakers, context-loss recovery, long-session memory growth, production authentication, real cross-device use and live permission settings are unverified. The tests do not cover every outfit with every activity or manually play every puzzle in every browser. A full mechanical facial rig, cloth and finger contact simulation, cinematic orchestral recording and photorealistic portrait are outside this procedural implementation. Background notifications with a closed page still require separate push support.
