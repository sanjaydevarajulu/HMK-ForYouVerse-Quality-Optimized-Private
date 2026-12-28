# Freeze Root Cause Analysis

The old React map branch unmounted its scene on tab changes. Re-entering ran the constructor and reloaded models. A direct cold mount took 5.35 seconds and a second mount took 7.69 seconds. Retaining the scene for menus removes that repeated constructor. The paired cold mount still took 2.65 seconds. The later independent repeat took 1.85 seconds. Even after the first visible scene the software renderer has repeated >500 ms gaps. See 11 for raw samples.

The original constructor ran animation synchronously before returning. Moving first render to RAF reduces measured constructor work but shifts some work later. Model readiness, screenshots and ordinary frames are measured separately. Dynamic imports, WebGL startup, procedural layout and initial shader work are still on the critical path. The largest recorded long tasks overlap startup or image capture. See the additional diagnostic below for JS issue time and GC observations. No independent GPU time was obtained.

The normal film issued one low rig request. Local GLB resource entries lasted 3–14 ms. No seven-request failure reproduced in this run. API resource durations were in tens of milliseconds. Long frame delays also occurred in a scene harness without database traffic. This rules out a required database cause for those specific stalls. SwiftShader rasterizes on CPU. GPU timer queries, React commit counts and hardware memory pressure remain unmeasured. Do not extrapolate these results to phones.

Next isolate a trace without screenshots and compare scene construction, first compiled draw and steady frame costs on an actual GPU. Prioritize the slow initial frame and Love Garden submissions before adding more scenery.

## Separate load failures

The earlier public sandbox restored Love Garden after starting Cherry downloads. Seventeen requests were cancelled during the route switch. Resolving the authenticated stage before mounting prevented this in the candidate. In a later film run under contention, the princess loader entered its retry state before confirmation. The button was covered by the recovery panel. The original exception was not logged, so timeout versus decode failure remains unproven. The revised build requests the selected GLB bytes first. The application retries a failed online request once and then offers a visible recovery action above the invitation. A loading failure is never a successful login or completed journey. See model.txt and recovery.jpg.

## Supplemental instrumented rehearsal

The isolated 480 × 300 Chromium test used reduced motion and software WebGL on the loopback API. Browser instrumentation was added by tests/profile-quality.py in the test process only. Host load and tracing overhead make this a diagnostic, separate from the paired benchmark.

- Practice button observed at 1084 ms from navigation. Post-entrance sample marker at 104340 ms, including test selection and a 2.2-second settling wait.
- Rig GLTFLoader parse promise elapsed 8018.0 ms, including scheduling. WebGL shader compilation and program link JavaScript calls, respectively, took 76 calls in 0.0 ms / 38 calls in 0.2 ms. Asynchronous GPU completion is outside these totals.
- 141 renderer submissions with median JS return time 0.3 ms and worst 7285.4 ms. Trace reported 131 major/minor GC events with maximum observed duration 39.2 ms. Trace events are not a complete measurement of main-thread pauses.
- React App function invoked 67 times, including 20 after the movement marker. Render invocations do not equal commits. First observed position change occurred 7807 ms after synthetic key input. Checkpoint request took 7058 ms including a seven-second deliberate delay. The first motion sample arrived after the response. At 101.7 s the renderer submitted about 1,660 calls from the end-of-film angle. The next draw started at 112.1 s, after a gap longer than the injected delay. This result alone does not establish a synchronous save dependency.
