# Final Acceptance Report

> **Update:** The local candidate has since migrated from Firebase Auth/Firestore to Supabase Auth + Postgres behind `/api/v1`. The acceptance decision remains **HOLD** for deployment; see [../SUPABASE_MIGRATION.md](../SUPABASE_MIGRATION.md) for the current local-first backend and setup.

**Decision — HOLD. Local engineering candidate only.** Do not deploy the private ZIP or overwrite the December source. This branch is derived from HMK-P01-P17-Private.zip. HMK-ForYouVerse-Staging-Private.zip was unavailable. The local candidate improves actual game code. It is not a verified merge of the owner's Windows revision.

| Work | Outcome | Evidence |
|---|---|---|
| Q01–02 | Checkpoint, alignment matrix, restored layout fixture, dependency correction and synthetic builds. Exact source comparison is blocked. | 01–03 and SHA256SUMS |
| Q03–04 | Menu reuse, scheduling, GPU batching, prioritized model loading, retry and cache isolation implemented. Frame targets remain unmet. | 04–06 and 11 |
| Q05 | Movement and camera damping, orientation, ten world transitions, activity cancellation and controlled WebGL recovery tested. | 07 and 13 |
| Q06–07 | All six entry scenes and valley reviewed. Material, lighting and animation refinements are selective. More art polish and hardware review remain. | 08–09 and evidence |
| Q08 | Eight login widths and isolated game rotation exercised. No comprehensive device signoff. | 10 |
| Q09 | Offline queue, conflicts, synthetic checkpoint and emulator transaction tests passed. | 12–13 and 15 |
| Q10 | Three distinct local verification rounds. Archive and static review remain private. Longer stability observations were split by an environment interruption. | 11–17 |

The first comparable Cherry pair improved median frame time from 1,433 to 1,158 ms and reduced synchronous mount from 5,347 to 2,646 ms. Cold p95 changed from 1,817 to 1,850 ms. The later instrumented and resumed samples have different conditions. These results cannot support a 30 or 60 FPS claim. The approved calendar, puzzle and economy rules, private bank hash, original models and terrain definitions remain in place.

## Owner actions

1. Compare with the actual latest private staging archive in a separate folder, including any environment validation and limiter adapters. No secrets are needed for source review.
2. Review the actual images, synthetic playthrough and unresolved P1s. Profile cold and warm starts, the full film, half-hour movement, background recovery, joystick plus pinch, per-world save/resume and orientation on real hardware.
3. Keep maintenance on. After explicit authorization only, resume the remaining checks in 17. No publish, DNS, cloud configuration, paid services or remote push was performed.

## Reading the results

The final stress observations are under 13. The historical baseline fixture is preserved separately from the recorded measurements. The available software environment cannot meet the intended interactive frame budget. Use the private source README for Windows practice. The companion staging archive contains only the inert local review site. It cannot authenticate or access cloud data. Use the gallery offline to examine captures without setup.
