# Quality branch measurements

The newest comparable samples, timing scope and known regressions are in [the quality comparison](quality-sprint/11_BEFORE_AFTER_BENCHMARK.md). Earlier data below describes different builds and measurement windows.

---

# Rendering and measurements

The target of 30–60 FPS remains unverified on phones and hardware GPUs. The software renderer here falls well below it. Do not infer device performance or a 60-second wall-clock run from the review clips.

## Comparable checkpoint sample

`tests/bench.py` launches Chromium with ANGLE SwiftShader at 640 × 390, low, afternoon, Cherry Blossom Park checkpoint 1. The world uses its normal requestAnimationFrame loop. It reports a short eight-interval sample after the character becomes available. The baseline and updated measurements are separate runs in a shared cloud environment. Cold shader compilation, contention, cache state and the small sample can strongly affect the result. These are observations and cannot isolate the contribution of any one change.

| Measurement | V122 | V123 |
|---|---:|---:|
| Model ready callback from mount | 31.20 s | 13.90 s |
| Mean observed frames/s | 0.48 | 0.98 |
| Median interval | 2,292 ms | 958 ms |
| Longest interval | 2,633 ms | 1,533 ms |
| Visible avatar triangles | 121,888 | 14,652 |
| Visible avatar meshes | 32 | 26 |
| Last render calls | 308 | 302 |
| Last render triangles | 374,322 | 267,086 |
| Renderer texture count | 26 | 32 |

See [V122](results/baseline.txt), [V123](results/benchmark.txt) and [a second V123 run under competing browser load](results/benchmark-shared.txt). The latter observed 0.75 FPS and an 80-second callback. Callback time includes game initialization and software rendering. It is not a network download measurement.

## Level of detail

| Asset | Triangles | Joints | Batches | Bytes |
|---|---:|---:|---:|---:|
| Low | 14,652 | 50 | 26 | 1,231,688 |
| Medium | 27,616 | 50 | 26 | 1,965,780 |
| High | 61,904 | 50 | 27 | 4,144,196 |

V123 keeps the existing three selectable graphics tiers and Auto. The high model occupies the brief's suggested Ultra range. Low and medium run slightly above the proposed budgets to retain the sculpt and ornaments. Auto chooses low on devices reporting at most four logical processors and medium otherwise. Model selection occurs when mounting a world. The in-session adaptive renderer changes resolution and effects without replacing a moving skeleton. DPR caps are 1, 1.5 and 2. The film can drop the low framebuffer to 0.68 under load. The world and model are still present.

The game prefetches an automatic model during login. The worker precaches all three models for later use. The complete uncompressed public file payload is approximately 11.1 MB. The cost is additional first-visit cache storage. The expedition uses a 680/1,840-point shared effects buffer, 38 guide positions and the existing 2,600/7,600-point sky buffer. The in-game character's skinned batches do not use stale bind-pose culling bounds. Their materials and geometry are released on world disposal. A scene change reuses the downloaded bytes.

The sampled eye rail runs at up to 30.87 world units per second in the faster transfers. Sampling at 60 Hz in five aspect ratios gave approximately 128 degrees per second peak view rotation after easing. These measurements describe the curve, independent of the browser frame rate. Prefer reduced motion for sensitive viewers. Validate a full uninterrupted run, thermals, memory, touch and audio on intended Android and iOS devices before release.
