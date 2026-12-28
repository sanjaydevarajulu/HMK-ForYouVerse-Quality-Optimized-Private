# V123 visual review

Open [the review gallery](review.html) locally. It uses only evidence files bundled beside it. The game runs from the separate public tree and never loads these recordings.

[Expedition review](expedition-sampled.mp4) is a silent 60-second sequence of real Chromium screenshots at one sample per second. [Character movement](character-motion.mp4) is a silent eight-second clip of 96 WebGL frames captured from the game's private inspection camera at fixed 1/12-second steps. The clips represent sampled game time. They do not establish real-time FPS. The inspector clip drives poses in place for comparison. The footage includes genuine park foreground occlusion, including the Stage 1 platform. No concept art, pre-rendered scenery or recorded movie is used by the entrance.

## Review notes

The final long A run captured the park at 800 × 480, low graphics. The frame set includes every integer second through the presented gameplay frame. The test advances the real director using fractional seconds and renders once per sample. The first 60 files are near the indicated second (+0.03 s). The last is the completed handoff. Separate B and mobile tests were sampled during development, including a targeted second gate pass. The private Atelier toggle and rehearsal indicator belong to the test environment.

| Seconds | What was visible in the sampled frames |
|---|---|
| 00–04 | Paired portals, contracting selection, light rings, beam and crown. Some title cues are faint on their first sampled frame during fade-in. |
| 05–09 | Crown, spatial spark shells, hearts and a widening gold ring. The B view uses stars. |
| 10–14 | Jewel, butterfly opening and flutter, brightening clouds. The wing silhouette narrows during a flap. |
| 15–19 | Layered drifting banks separate into the real sky and park. The island fills much of the vertical field on portrait displays. |
| 20–24 | Blossom trees, path, birds and fountain. The existing island is open and sparsely planted in places. It has no added terrain. |
| 25–29 | Fountain partial orbit, jets and glints. A large foreground lamp in an early cut led to an adjusted camera position. |
| 30–34 | Wishes spiral around the tree, star and departure. The camera opens out for the fast transfer. |
| 35–39 | Swing, surrounding blossoms and empty rocking bench. The turn toward the gate rises above the path. |
| 40–44 | Outside approach, petal arch, passage, park crossing and house exterior. Reversing the approach reduced peak rail speed from about 75 to 31 scene units/s. |
| 45–49 | House, gazebo and wide garden sweep. The carousel and lanterns are part of the panorama. The existing birds can pass in front of the architecture. |
| 50–54 | First full-body view, butterfly and camera approach, three-quarter and front portrait. A soft diffuse contribution reduces underside glare on the nose. |
| 55–60 | The camera pulls away above the gate, the marker lights and the normal third-person view takes over. An existing arch briefly overlaps the character during the orbit. |

## Character and interaction evidence

See the gallery for front, side, three-quarter and elevated views, eye and nose detail, blink, smile, full body, hair, embroidery, day, night, wind, turn, stop, walk, run and celebration. A separate activity run captured [the moving seat](screenshots/princess-dream-swing-detail.jpg), [the wish](screenshots/princess-wish-detail.jpg) and [night gate fireworks](screenshots/fireworks.jpg). The photos use the actual park and its activities. Character detail captures suppress ordinary HUD elements. Mobile-shaped canvases cover selection, B, the guide, key attractions, the princess reveal and Stage 1.

## Limits

Single-second sampling cannot rule out transient clipping or measure motion comfort. Poses use a stylised procedural mesh. Some low-detail hair boundaries, fabric intersections and shoulder movement remain visible from extreme angles. Eye closure and gaze are approximations. The low-resolution inspection clip includes the original stage and gate in the foreground. Desktop viewport tests cannot establish device touch accuracy, sustained frame rate, sound quality or platform-specific behaviour. Review the live game on intended phones before release.
