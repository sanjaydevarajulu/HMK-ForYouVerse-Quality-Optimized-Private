# Test Round 2

## Stress, responsiveness and failure recovery

tests/places.py in STRESS=1 mode re-entered and cancelled Petal Gate and Dream Swing ten times. It resumed after each pause and requested a checkpoint return. The movement and camera probe ran for 120.228 seconds of actual time with alternating directions, day/night, weather changes, and fireflies, petals, aura and butterflies together. Only 57 samples were taken under software rendering. The position changed, geometry counts went from 113 to 128 and texture counts from 30 to 34 while new effects appeared. These are render counters for resources seen so far. They do not measure memory freed by the GPU. See evidence/after/stress.json and stress.txt.

tests/mobility.py used touch input, keyboard, mouse orbit, checkpoint return, a cancelled activity, portrait and landscape rotation, deliberate suspension, resume and WEBGL_lose_context. The test reached ten complete world transitions covering all six worlds with one canvas each and zero on disposal. Revisited Cherry scenes showed 112 geometries and 30 textures both times. Observed heap samples rose and fell between 46.4 and 97.6 MB. The recording in evidence/mobility/movement.webm is a live canvas capture, 440 × 278, 26 encoded frames. It ends before the transition loop. It excludes the DOM controls and does not certify smoothness. The video has no synthetic time steps.

## Extended movement

The cloud session stopped during the first 30-minute attempt. The second run requested another 12 minutes. These are independent processes on the generated Low Cherry module, with keyboard direction changes every 5.5 seconds, at 256 × 160. The host also ran regression tests. The last recorded sample of each run gives **30.75 minutes combined**. No uninterrupted half-hour is claimed. Counters show lazy resource creation as the camera moves. Stable repeat counts across world switches give limited evidence against accumulation. They cannot rule out a leak. Raw sample columns are elapsed ms, renderer frame number, geometry count, texture count, heap bytes and x/y/z. The first session lost its final cleanup observation.

| Session | Sampled minutes | Frame counter | Geometry | Textures | Heap MiB | End marker |
|---|---:|---|---|---|---|---|
| soak | 18.75 | 4 → 209 | 103 → 111 | 28 → 29 | 34.5–36.6 | False |
| soak2 | 12.00 | 4 → 1324 | 112 → 151 | 30 → 35 | 35.9–39.0 | True |

## Failure injection

- tests/outbox.py passed concurrent RAF callbacks during delayed mock 401 and token renewal, lost selection acknowledgement recovery, IndexedDB offline queue, owner switch, replay, second browser context and stale revision denial.
- tests/failure-quality.py solved the three synthetic trials and disconnected before submitting a multiline answer. The pending-save warning prevented logout when declined. Reconnect applied one completion and restored a confirmed checkpoint. See failure.txt. Session tokens and answer text are excluded from evidence.
- The independent emulator tests checked actual candidate transactions. The loopback browser used synthetic storage. Neither test accesses the live Firestore project.
- The movie completed in normal time mode but missed the frame budget. Real tab suspension by an OS, physical multitouch, background push, low-memory process termination and live network latency remain outside this coverage.

Steady-state checkpoint probe results in evidence/moving-save.json. The browser received HTTP 200 and the test held the response for 12 seconds before exposing it to the application. While it was pending, 1 of 1 observed animation callbacks showed an avatar position different from the initial sample.

The moving save observation establishes that the movement path can advance while the acknowledgement is pending. Only one changed frame was observed in the twelve-second interval on this busy software renderer, which fails the responsiveness goal. On subsequent hardware tests, compare the exact same position, effects and workload with and without the delay.

In the second movement session the player entered newly visible areas. The recorded geometry and texture counters increased as new assets were drawn. These counts are per renderer and are not GPU byte counts. In the separate ten-transition exercise repeated visits to identical scenes had matching geometry and texture counts, while JS heap decreased on some returns. No continuously growing leak was proved or ruled out. Repeat a single uninterrupted 30-minute test on hardware with identical route loops and retained-object snapshots.
