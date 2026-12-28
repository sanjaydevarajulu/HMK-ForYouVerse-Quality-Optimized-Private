# Cherry Blossom Village V2.0 on V123

This is an in-progress redesign of the original Three.js game. The playable build includes the outer landscape, eleven destinations and the existing town. The full art, sound, animation and mobile acceptance targets remain open.

## Play and build

- Open the offline ZIP, extract the HTML and open it in a current Chrome or Edge browser with WebGL 2. Choose A or B, Level 1, then Test Login. Use Explore at the bottom. Tap a destination, wait for the walk to finish, then tap the action. Exit restores the position at the attraction. Drag the joystick to walk, drag the scene to look around and pinch to zoom. Use the existing Menu for checkpoints, original activities, settings and weather.
- The private practice HTML includes 170 approved questions. Each session starts fresh and uses memory only. Keep that file and the full project private. The separate preview uses a generic practice prompt and contains no personal bank. Both versions include the 85-level picker. Choose Watch full intro to enter the original journey flow.
- For source rehearsal run `python3 tools/local.py` in the project root, then open `http://127.0.0.1:3122/?qa=1`. The legacy rehearsal uses saran for both fields. The original README covers login, test progress, production rules and restoration.
- Existing public assets and libraries are vendored. Run `npm ci` with Node 22 to prepare developer tooling, then `npm test` and `node tests/valley.mjs`. Regenerate the private HTML with `node private/oneclick/build.mjs` or its sample-only version with the extra flag `--sample`. The outputs are in the parent directory. Only the contents of public/ belong in Cloudflare hosting. Keep Firebase prerequisites and rules review separate. Nothing was deployed.
- Use Explore → Village tour for a skippable 60-second scenic pass. Explore → Princess photo offers orbit, turn, poses, lighting and a PNG save. Reset light returns control to the existing world clock. Test-only Preview growth cycles through simulated decoration counts without writing game progress.

## Architecture and file inventory

The base is the V123 source at 2a6b3ab. No new runtime package, downloaded model, paid service or external media was used. Original asset credits and vendor licences remain under public/. New scenery uses generated Three.js meshes, water and vegetation shaders, and synthesized audio.

New source under public/src/ includes sakura-map.js for elevation, crossings, destinations and the tour spline, sakura-landscape.js for geometry, spatial instance batches and materials, sakura-valley.js for actions, growth, effects, photos and lifecycle, and sakura-controls.js for pointer movement. Tests are in tests/valley.mjs. The private oneclick folder holds the independent practice builder and QA tools.

Modified files under public/src/ are world.js for scene mounting and controller arbitration, explore-navigation.js for safe movement out of existing checkpoint overlaps, expedition.js for river and royal tree camera keys, living-princess.js for seated arm targets, main.js for account-scoped discoveries and sound, and style.css for controls and mobile layout. public/sw.js has a distinct cache and four new module entries. This guide and the evidence folder supplement the original V123 documentation.

## Feature status

“Partial” identifies remaining requested work. “Implemented” means functional coverage with further validation pending. A tested subfeature does not imply a full device or release pass.

| Brief | Status | What is present and what remains |
|---|---|---|
| 1–3, 30. Existing world and art direction | Partial | Real 3D in the original scene with original avatar, structures and stages. Many silhouettes still show faceted geometry. Higher detail foliage, building interiors and surface work remain. |
| 4. Geography | Partial | Expanded land, mountain and hill perimeter, outer walk, new gardens and elevated crossings. Much of the playable land remains level. Small unmodeled collision surfaces and edge transitions need review. |
| 5. Sakura | Partial | Seeded trunks, branches, clustered blossoms, breeze shader, ornaments, existing night lights and falling petals. Full botanical detail, varied wind response and canopy obstruction handling need more work. |
| 6. Crystal River | Partial | Flow shader, ripples, rock banks, two arched bridges, timed boat ride, three camera positions, return and exit. Reflection is stylized. Turnaround, dress contact, boarding and all camera clearances still need refinement. |
| 7. Moon Garden | Partial | Lotus pool, night preview, cinematic bench, rippled moon highlight. No dynamic mirror rendering. |
| 8. Royal Sakura | Partial | Giant tree, stage-driven ornaments, orbit, finale decorations and particle bursts. The full automated celebration and bespoke score remain. |
| 9. Butterfly Garden | Partial | Moving wings, golden guide, hidden bloom and local discovery flag. Follow motion is scripted and there is no inventory reward. |
| 10. Sky Walk | Partial | Elevated ramp, rails, edge restrictions and viewpoint. Additional observation stops and further clearance tests remain. |
| 11. Waterfall cave | Partial | Animated curtain, crystal alcove, audio and Moonstone discovery. The cave is small and the approach needs more animation work. |
| 12. Palace | Partial | Layered roofs, gold ribs, lit windows and distant view. Facade detailing and integration into surrounding slopes need polish. |
| 13. Princess photo | Implemented | PNG, hide controls, framing through orbit and zoom, turn, wish and celebration, temporary light. No depth of field or separate portrait lens. |
| 14. Firefly Forest | Partial | Animated night swarm with a dedicated viewing action. Individual avoidance and responsive flocking remain. |
| 15. Evolution | Implemented | Derives growth from actual completed Cherry levels, with the village end from worlds[0]. Local optional discoveries use separate scoped keys. Cloud migration of discoveries is outside this build. |
| 16. Flowers | Partial | Proximity bloom, secret and progression clusters. Geometry appears incrementally rather than unfolding every petal. |
| 17. Sunset Seat | Partial | Bench, sunset preview, seating and camera. Uses the current rig with adapted arms. Cloth and foot contact are approximate. |
| 18. Original attractions | Partial | Fountain, Dream Swing, carousel, Wish Tree, Petal Gate, lanterns, gazebo and Petal Shower House remain on their original lifecycle. Smaller proximity signs and shared scenery changes. No full independent remodelling of the original props. Flower Maze added separately. |
| 19, 24. Weather and effects | Partial | Existing time, weather, sky and magic settings retained. New lighting previews and local effects. Full weather transitions and expanded effect variants remain. |
| 20. Introduction | Partial | 60-second portal and butterfly sequence preserved with updated river and tree shots. Separate tour covers additional landmarks. Changes do not replace the approved opening or implement every proposed shot. Asset readiness and skip gates remain. No proof of hitch-free playback. |
| 21–23. Movement and camera | Partial | Original rig, tap routing, elevated ground, analogue stick, photo and ride control, orbit, pinch and gyro gain. Some turns, hand contact, scripted walks and camera transitions remain abrupt. Real touch and gyro need devices. |
| 25. Wish time | Implemented | Existing 11:11 IST logic, notification attempt, new chime and isolated QA star preview. No closed-site push or live timed notification validation. |
| 26, 33, 35. Progress and testing | Implemented | Existing puzzle, daily gating, stamps, recovery and 85 stages unchanged. No new authentication bypass in production. Test-only visual growth and sample prompt. Live auth, admin UI, cross-device persistence and actual Firestore were not tested. |
| 27. Audio | Partial | Original music, synthesized chimes and filtered ambience in selected areas. No full spatial mix or listening test. |
| 28–29. UI and modules | Partial | Responsive Explore menu, travel and contextual controls, modular systems. Full localization, icon system, map and interaction accessibility review remain. |
| 31–32. Performance and loading | Partial | Reused materials and shapes, spatial batching, existing renderer quality presets, asset gate and cleanup. High draw counts, shader initialization and fog need profiling. No new full streaming or loading flow. |
| 34, 36–39. Validation and release | Partial | See browser evidence, automated results and open items below. No subjective score or release certification. |


## Evidence and limits

- The Node suite passed for the journey gate, trajectory samples at five aspect ratios, all three original rigs, 85 engineering level flows, progression, recovery, cooldowns, stamps, and package checks. The added test passed for all eleven terrain routes, water restrictions, both bridges, elevation, hedge clearance and manual movement at the original overlapping gate spawn. See evidence/node.txt.
- Recorded Chromium with SwiftShader in an offline browser context. The QA builder bundles the same World modules, substitutes a sample prompt, and permits deterministic 100 ms simulation advances between renders. Browser evidence reflects several iterations. It verifies sampled interactions and rendering, not real-time speed or direct file launch. Camera measurements are synthetic samples. At the final Stage 1 view renderer.info reported 231 draw calls and 237,252 triangles. A wide early tour view reached 1,325 calls and 745,984 triangles. Budget remains high. No hardware FPS or physical phone claim.
- The route pass reached every Explore destination using the game path planner. A first attempt to run photo mode after the maze timed out because the test toggled the automatically restored menu. Subsequent tests selected photo mode separately. They also found and corrected the gate stick overlap, obstructed bridge view, maze shortcut, and tight portrait orbit. Later checks verified joystick movement, exit ride, full maze traversal through the hedges, 15-stage growth preview, handheld viewport, photo pose, downloaded PNG signature and restore. Browser scripts exercised selected cases with stepped time. Some scripted buttons were invoked directly, so full hit testing and manual comfort remain unverified.
- The stills are genuine rendered frames. Dawn and tour views are in morning, river, sakura and palace. Day views include boat, maze and spot2 through spot6. Moon Garden and Firefly Forest use night. Sunset Seat is spot9. The mobile menu, full growth and wish pose are mobile, finale and pose. The filenames in routes.log refer to earlier traversal samples. Later captures take precedence.
- Controls and poses can still intersect scenery or fabrics, especially near lanterns, steep turns, archways and seats. Naturalistic garment physics, fully modeled hands at every interaction, true water reflections, ground sculpting, HUD localization, full-camera clearance, device performance, soak testing, full intro playback after the new rail, all original activity lifecycles, service worker offline reload, real notification delivery and live backend testing remain open. Keep this as a private review build.
- The QA scripts in private/oneclick use the development workspace layout and Python Playwright with Chromium. Create sibling scratch/ and valley-shots/ directories beside the project. Run node private/oneclick/qa.mjs --sample then python3 private/oneclick/confirm.py from the project root for the targeted maze and photo pass. The shipped practice builds have no manual frame hooks.

