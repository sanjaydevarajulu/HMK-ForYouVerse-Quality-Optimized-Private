# Animation And Texture Review

All original princess GLB files and clips are preserved. tests/v123.mjs checks 14,652 / 27,616 / 61,904 triangles, 50 joints and three clips per tier. Character load and movement blending changed. Skeleton and body proportions did not. The award, swing and ambient controllers remain live. Dress and hair behavior is rig-driven approximation. No guarantee of perfect foot or garment contact.

In tests/film-quality.py the normal-motion 560 × 350 Low rehearsal confirmed Journey A without stepping time. The overlay detached after 120.68 s, 298 recorded frame intervals and 35 long tasks. Worst gap 4,216 ms. The 60-second game clock guards large stalls at 0.48 s per tick. A longer wall time is therefore expected in this renderer. No exception was reported. The film completed but fails the smoothness requirement. The recording consists of timing data and two screenshots. The first capture showed an inactive joystick, subsequently hidden at construction. This initial trace precedes the last cache and UI corrections.

Inspected the active character, emblem, grass/paving texture generation, day and night lighting and sky output in Chromium. DOM UI and SVG stay independent of render scale. Canvas albedo uses sRGB and actual scene textures retain their authored size. No upscaling, new decoder, external upload or source art replacement. Full image-by-image art certification, anti-aliasing changes after manual tier selection and device skin or hair close-ups remain outstanding.

## Final film and inspection

A concurrent rerun timed out at Journey A while the recovery panel was visible. The subsequent isolated run with the revised loader completed naturally in **80.66 seconds** from confirmation, with **413** captured intervals, **12** long tasks and a **1,900 ms** worst interval. The 560 × 350 software renderer, host load and run date matter. Do not attribute the timing difference entirely to the code. The final short-landscape sync label was moved away from subtitles after capture. See evidence/initial-film/ for the earlier run and evidence/normal-film.json, film.jpg, arrival.jpg for the rerun. The offline review gallery uses actual screenshots. The browser harness's fixed-time legacy animation sequence is distinct from the normal-time capture.

tests/asset-inventory.py checked the dimensions and referenced textures of 33 generated image, vector and model files using Pillow and GLB metadata. See evidence/asset-inventory.md. The login WebP is 690 × 1086. Do not enlarge it to fill wide desktops if the original detail is required. The PWA icons are 192 × 192 and 512 × 512. The legacy rig and duplicate color atlases are retained for compatibility.

The legacy-stepped directory shows crown and princess detail plus two posed activities. Those are original sandbox frames with manual time steps. They are useful as visual references only. The generated world photographs and normal-time entrance are separate.
