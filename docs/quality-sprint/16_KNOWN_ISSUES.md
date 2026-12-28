# Known Issues

## Blocking issues

| Severity | Reproduction | Observation and required follow-up |
|---|---|---|
| P1 | Run tests/quality.py at 640×390 Low in SwiftShader and leave Cherry at the starting marker. | Repeated gaps above 500 ms. The cold p95 did not improve in the original pair. Capture separate CPU/GPU traces on supported hardware and isolate first draw, sky, shadow and material costs. |
| P1 | Enter a fresh practice journey without reduced motion, including under load. | Slow wake-up and cinematic handoff. Final isolated run took 80.66 seconds after confirmation. Resolve device frame pacing before acceptance. |
| P1 integration risk | Compare this fallback to the actual December staging folder before any deployment. | Owner revision missing. A service binding named LIMIT does not prove the exported RPC matches LIMIT.limit({key}). Wrong binding or environment can deny all hosted requests. Reconcile locally without changing any cloud settings. |

## Repaired in the local branch

- P1 repeated world rebuild on returning from Settings. Four round trips preserved the same canvas.
- P1 aborted speculative model requests on restore. The Stage 32 fixture requested the princess only.
- P1 invitation blocked by character load failure. After prioritization and explicit recovery, two deliberately failed requests no longer prevented successful retry and selection.
- P2 Love Garden canopy and Princess Kingdom entry arch obstructed the opening view. See gallery before and after. The short landscape save status has been moved away from the bottom subtitle band.
- P2 stick visible in the invitation. Hide until enabled. Film rerun shows the controls returned at gameplay.

## Remaining visual and coverage risks

- P2. In Low, zoom close to thin foliage or the princess silhouette and inspect diagonal edges. MSAA is selected when the renderer is created. Changing tiers during play will not change the original context or avatar tier. Inspect at device DPR.
- P2. Enter Dream Island or Birthday Castle and orbit near the rim. Later worlds retain simpler geometry and large open patches. Camera clearance around every landmark and every orientation is unverified.
- P3. Open the staging sign-in page on short landscape screens with the SDK blocked. The complete form may require vertical scrolling. Check soft-keyboard and cutout handling on real devices.
- No confirmed P0 in local checks. No guarantee of absence. Live authentication, domain, permissions, bank setup, data migration, limiter and true cross-device persistence were deliberately not tested.

The traced post-film angle submitted about 1,660 calls versus 254 at the separate front inspection angle. In the instrumented run, the maximum observed GC duration was much shorter than the long rendering stalls. Revisit per-landmark batching, asynchronous shader preparation and GPU backpressure first. Do not interpret the initial front camera microbenchmark as a measurement of the entire park.
