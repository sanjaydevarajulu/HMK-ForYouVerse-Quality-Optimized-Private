# V123 implementation guide

## The Living Princess

The active avatar in all six worlds is an original stylised adult fantasy character. The sculpt, garment, ornaments, textures and animation data are generated locally from the math and profiles in `tools/couture.py`. There is no network dependency for the model. To rebuild it, install NumPy and SciPy in an isolated Python 3 environment, then run these commands from the project root.

```sh
python3 tools/couture.py 0
python3 tools/couture.py 1
python3 tools/couture.py 2
```

The GLBs in `public/art/princess-123-*.glb` contain mesh batches, embedded PNG maps, PBR materials, joints, inverse bind matrices, skinning weights, morph targets and Idle, Walk and Run clips. The runtime drives the same joints analytically in `public/src/living-princess.js` so movement, hand targets and pendulum orientation can respond to the game. There is no second character render loop or animation mixer. The embedded clips provide simple motion references for GLB viewers.

- The face has a continuous cheek, jaw, bridge, tip and lip surface. A painted skin map adds blush and lip definition. The eyes use curved almond patches, a radial hazel map, pupil and catchlights. Lashes and brows deform with the eyes. Smile, Sad, Surprise, Wide, Blink and Sit provide six named morph controls. A diffuse reflector balances stage lighting.
- Fifty joints cover the body, four arm and leg chains, hand and finger groups, toes, pendants, five three-link hair chains and eight gown sectors. Each vertex uses up to four influences. Long hair, the split hairline and face locks share a strand texture. The scalloped satin layers use a repeating original floral pattern with a separate edge braid.
- Route travel, free travel, turning, stopping, looking, celebration, wishing, gazebo gestures and seated motion share one controller. It blends the walk amplitude and stride speed, damps yaw, schedules occasional double blinks, and adds breathing, hand, shoulder and head motion. Secondary hair and skirt springs integrate in at most 1/90-second steps with angle limits. Wind follows weather. Reduced motion shortens the entrance.
- The wish pose reaches toward two close hand targets and closes the eyelids. The bench anchor follows its existing pivot. A local vertical offset, thigh and knee bends, the Sit morph, body pitch and two support targets align the princess with the seat. The pet stays at the activity's original waiting point. A successful new letter triggers four seconds of joy. The reaction does not grant anything.
- `world.js` still owns the camera, interaction route, world clock, graphics selection and disposal. Original optional wardrobe rewards remain available. In-progress model downloads share a byte cache. Scene destruction disposes skin buffers, geometry, maps and materials. A failed model offers Retry and holds entry.

## Director and camera

`awakening.js` retains authentication, the invitation, unlimited portal decision time, change-of-mind and the Firestore transaction. It enters CINEMATIC_PRELOAD on admission. A new long sequence advances only with a ready model and settled park loads. The gate consumes elapsed seconds from the one world animation loop. Each increment is limited to 480 ms to avoid skipping a scene after a stall. Hidden tabs and context loss suspend advancement. Presentation of the first gameplay frame precedes completion. Reload after the lock uses the short return even when introSeen was never written.

`royal-flight.js` retains the existing sky, portal and crown meshes. A bounded interpolation table maps the opening effects to the master time. `expedition.js` fits cubic Hermite curves in seconds for the eye, aim, vertical FOV and guide. Endpoint slopes vanish and sign changes have zero slope. A sampled height envelope anticipates crossings of registered trees and attraction footprints. The Petal Gate pass uses its open centreline. Orbit and face targets are relative to the live avatar transform. The final pose is the world controller's own checkpoint camera. No replacement park is constructed.

| Seconds | Movement and effects | Sound cue |
|---|---|---|
| 0–5 | Portal centres, nested rings, beam, crown, first line at 4 | Activation and rising crown notes |
| 5–10 | Spatial shells, heart or star, title at 8 and line at 9 | Tuned bursts and chords |
| 10–15 | Jewel descends, wing surfaces open, guide hovers, invitation to follow at 14 | High paired chime |
| 15–20 | Cloud banks part at different depths, aerial view and line at 19 | Filtered wind and reveal chord |
| 20–25 | Descent along the actual path among trees and birds | Forest rustle and light notes |
| 25–30 | Arc around the fountain with water streams and spark burst | Water noise and chimes |
| 30–35 | Wish Tree spiral and rising star, text at 34 | Wish motif |
| 35–40 | Empty Dream Swing moves, guide crosses the seat, camera rises | Swing arpeggio |
| 40–45 | Through the gate, petals, rising transition to the house | Petal and architecture cues |
| 45–50 | Gazebo, garden and carousel panorama, descent toward spawn | Broad chord |
| 50–55 | Full body, guide, three-quarter view, face, blink, smile, welcome at 54 | Princess greeting |
| 55–60 | Path trace and marker burst, orbit, farewell, titles at 58 and 59, controls | Stage cue, final cadence and fade |

The portal, crown and cloud cues use original synthesized sound in `royal-score.js`. A Web Audio bus mixes wind, pitched transients, filtered noise, soft pitched bursts and a repeating chord bed. It respects mute and media activation. Background world music waits during the film. No commercial sound recordings were added.

## Attraction registry

The registry resolves real groups at mount. Each entry includes its centre, yaw, height, radius, local basis, viewing point, approach and exit references, start time, duration, effect, cue and reset operation. Sample world X and Z coordinates below come from the V122 browser baseline. The group transforms take precedence.

| ID | X, Z | Active interval | Action |
|---|---|---|---|
| blossom-show | 14.07, −4.02 | 25–30 | Jets and falling sparks |
| wish | 0, 7.236 | 30–35 | Spiral, light and rising star |
| dream-swing | −16.08, −10.72 | 35–40 | Temporary empty pendulum |
| petal | −14.74, 14.74 | 40–43 | Shower through the arch |
| petal-house | 14.74, −13.4 | 43–45.6 | Exterior sparkle pass |
| tea | 0, −16.08 | 45.6–47.5 | Gazebo lamps |
| lanterns | 18, 8 | 47–49.6 | Lantern glints |
| blossom-ride | 7.102, 7.37 | 47.45–49.72 | Orbiting lights |

Temporary effects derive their age from the director. They share one dynamic point buffer, one small moving light and a guide history. They never call a gameplay activation, question, hint, stamp or reward operation. Cleanup resets the swing, releases the extra scenes and restores FOV, fog, pixel ratio and input. Settings replay reuses the locked profile and creates a temporary Cherry scene. The prior route, free path, position, facing, camera and target are saved in memory before replay. The previous stage is never written as Stage 1.

## Asset provenance and limits

The V123 princess source, procedural texture formulas, model, wing changes, camera and synthesis were authored for this project. No asset purchase, external generator, imported face, external audio or paid service was used. The supplied game assets remain subject to their original terms. Preserve the Kenney notices, Three.js and React notices and the attribution for the legacy Polyfork GLB. The older character files are retained for history and compatibility. The V123 model does not import vertices from them. See the existing credits in the public archive and the archived release documents.

The presentation is stylised. Hair and cloth use constrained secondary bones with a seated rest shape. There is no full strand simulation, cloth self-collision solver, individual finger capture or exact palm grip constraint. Eyelid closure is a morph of the visible eye and lash shapes. The camera checks sampled bounds and authored clearances. It does not perform a continuous mesh-level collision test. Newly moved landmarks require another rail and visual review.
