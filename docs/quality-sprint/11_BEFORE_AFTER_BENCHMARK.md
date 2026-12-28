# Before After Benchmark

**Performance acceptance failed on this renderer.** Same Linux two-core quota, Chromium 156.0.8078.79, ANGLE SwiftShader, 640×390, DPR 1, Low, afternoon. tests/quality.py mounts generated play modules using loopback and a test-only binding to the real renderer. Same Cherry stage 1 position (−13.588, 0.13, 14.524) and eye (−7.758, 3.140, 11.495) in both runs. First page and same-page second mount separated. Service workers blocked. Playwright routing disables HTTP caching. Warm here means a retained page, module and in-memory asset state. Timing begins after rig and decorative readiness, two RAFs and a screenshot. Each Cherry sample requests 20 seconds and at least three intervals. Raw fields in evidence/{baseline,after}/*.json. FPS is 1000 divided by mean frame interval.

| Metric | Cold before | Cold after | Warm before | Warm after |
|---|---:|---:|---:|---:|
| Frame intervals | 13 | 16 | 9 | 15 |
| Synchronous mount ms | 5347.10 | 2645.80 | 7688 | 4685.30 |
| Rig callback ms | 5988.10 | 5074.30 | 7889.90 | 6768.20 |
| Sample begins after capture ms | 38544.60 | 29602.50 | 33917.90 | 30534.90 |
| Mean rate FPS | 0.66 | 0.83 | 0.45 | 0.78 |
| Median interval ms | 1433.30 | 1158.30 | 2250 | 1316.50 |
| p95 nearest rank ms | 1816.70 | 1850 | 5566.40 | 1933.20 |
| Worst interval ms | 1816.70 | 1850 | 5566.40 | 1933.20 |
| Gaps >100 ms | 13 | 16 | 8 | 14 |
| Gaps >500 ms | 13 | 16 | 7 | 14 |
| Long tasks including setup | 9 | 8 | 4 | 14 |
| Longest task ms | 6031 | 6511 | 6432 | 3638 |
| Last draw calls | 231 | 254 | 231 | 254 |
| Last triangles | 237252 | 159644 | 237252 | 159644 |
| Textures | 30 | 30 | 30 | 30 |
| Geometries | 112 | 112 | 112 | 112 |
| Approx JS heap MiB | 35.00 | 36.70 | 36.16 | 36.60 |
| Page resource transfer bytes | 3496441 | 3375819 | 3954158 | 3429444 |

The camera and positions for Cherry match. Mount measures constructor return, not time to playable. The new first draw is deferred. Long tasks include setup and screenshot overhead. Transfer is page cumulative, and the heap counter is approximate. The shorter median and fewer submitted triangles come with increased calls. Both cases are far from the 33.3 ms p95 target. One pair per condition is insufficient for a run-to-run confidence interval. Raw distributions expose variation. The much older V123 0.98 FPS sample is not used as the comparator.

## Short exploratory world probes

Each later scene has a 3.5-second window with a minimum of three intervals. Before → initial quality pass. Start camera changes affect visibility. These are diagnostics, not reliable performance rankings.

| Scene | Samples | Mount ms | Rig ms | Median ms | p95 ms | Calls | Triangles |
|---|---|---|---|---|---|---|---|
| Cherry | 13 → 16 | 5347.10 → 2645.80 | 5988.10 → 5074.30 | 1433.30 → 1158.30 | 1816.70 → 1850 | 231 → 254 | 237252 → 159644 |
| Strawberry | 6 → 6 | 4923.50 → 7522.10 | 5050.70 → 8607.40 | 466.65 → 450.05 | 1016.60 → 883.30 | 379 → 385 | 135746 → 127990 |
| Love | 3 → 3 | 2455.20 → 1580.20 | 2599.30 → 4337.30 | 1433.30 → 1333.30 | 2766.60 → 1716.50 | 1094 → 1105 | 328768 → 300680 |
| Dream | 3 → 6 | 4779 → 4547 | 4867.20 → 6599.80 | 700 → 466.65 | 1799.90 → 800 | 141 → 209 | 76400 → 83242 |
| Princess | 6 → 4 | 1702.90 → 895 | 1777.30 → 3191.60 | 516.60 → 1041.65 | 1150.10 → 1249.90 | 133 → 163 | 74908 → 76806 |
| Birthday | 6 → 3 | 1710.50 → 2253.90 | 1795.30 → 3561.60 | 558.30 → 1783.20 | 833.30 → 2766.60 | 175 → 180 | 83780 → 78766 |

The comparison preceded the final per-object lamp and Love Garden batches, login import removal, idle cache trimming, grass source reuse, joystick visibility and hidden-size guard. Love Garden was then rechecked independently (evidence/recheck). Draws dropped from 1,105 to 358 and triangles to 288,564. The short recheck ran under contention, so its FPS cannot be compared to the other samples. A late code change is never backfilled into earlier measurements.

Shell navigation, exact ready-to-play timestamp and comparable save latency were not instrumented in the paired scene harness. The first separate unstepped film test logged the local practice button at 1.32 s and confirmation at 19.34 s from navigation, journey request 26 ms and seen request 30 ms, zero observed request failures. This includes no live OAuth or Firestore latency. The first reduced-motion portrait browser run reached the canvas after 93.6 seconds under concurrent software rendering. Menu identity, simulated camera response and synthetic asynchronous transport were tested separately. No GPU, physical input, independent decode or same-device cloud-save timings are claimed.

## Later independent quality sample

Repeat of the same direct stage, camera, renderer, viewport and duration. This used the resumed cloud workspace on the next day, with no other browser benchmarks running. The direct module probe does not include the React critical fetch. Its values are shown apart from the original before/after pair. See evidence/rcbench.

| Metric | Cold repeat | Warm repeat |
|---|---:|---:|
| Frame intervals | 23 | 24 |
| Synchronous mount ms | 1846.50 | 2911 |
| Rig callback ms | 3983.10 | 3864.70 |
| Sample begins after capture ms | 18537.40 | 12219.70 |
| Mean rate FPS | 1.19 | 1.23 |
| Median interval ms | 800 | 800.00 |
| p95 nearest rank ms | 1500 | 883.30 |
| Worst interval ms | 1666.50 | 1666.60 |
| Gaps >100 ms | 22 | 23 |
| Gaps >500 ms | 20 | 23 |
| Long tasks including setup | 10 | 7 |
| Longest task ms | 1963 | 2011 |
| Last draw calls | 254 | 254 |
| Last triangles | 159644 | 159644 |
| Textures | 30 | 30 |
| Geometries | 112 | 112 |
| Approx JS heap MiB | 36.10 | 36.77 |
| Page resource transfer bytes | 3377933 | 3431558 |

For further startup, rendering, request and input measurements see 04 and evidence/profile.json.
