# 02 EXISTING FEATURE INVENTORY

Her Magical Kingdom · Phase 0 · 17 December 2026 · Source audit

[Report index](01_PROJECT_AUDIT.md) · [Next](03_CURRENT_ARCHITECTURE.md)

## Reading the ratings

All bare module names below resolve under public/src/. Fully working is limited to the named behavior covered by deterministic checks in 13. Partially working means a flow exists with a known gap. Requires improvement covers functional polish or validation debt. Requires database integration means a device-only feature needs cloud persistence. Requires security improvement flags an authority problem. Requires production configuration means operational evidence is pending. Missing means no implementation was found in this release tree. The inventory groups features with a shared path and rating. The generated registers below enumerate individual activities and levels.

|Feature|Status|Evidence and scope|
|---|---|---|
|React web shell, English and Tamil|Partially working|main.js:49–90,218, login.js, sakura-valley.js. New Explore controls include English literals.|
|Royal login, Google popup, email registration/login, linking, reset, remember and logout|Requires production configuration|login.js:8–34, cloud-config.js. Verify actual providers and domain.|
|Invite checks and one journey per UID|Requires production configuration|firestore.rules:4–8,36–50 and journey-store.js lock. Rules present. Deployment unverified.|
|A/B select, cancel, retry, double confirm and skip logic|Fully working|awakening.js, tests/gate.mjs. Simulated store and clock.|
|Cross-device profile, answers, intro and keys|Partially working|journey-store.js:39–94 and main.js:134–161. Server reads exist. No live two-device run.|
|Legacy copy, UID namespace and backup isolation tests|Fully working|account-storage.js:2–10, royal-backup.js:6–8, tests/gate.mjs. Browser records are still editable.|
|Local rehearsal and unrestricted standalone testing|Requires security improvement|tools/local.py, journey-store.js:6,90–108, private/oneclick. Keep completely outside hosting.|
|Six level ranges and 85 generated puzzle configurations|Fully working|rules.js:1, advanced-config.js:15–25, tests/regression.mjs. Algorithmic checks only.|
|Circuit rotation, laser mirrors and code validation|Fully working|expert-engine.js, advanced-config.js, tests/gate.mjs. Local transitions only.|
|Five code guesses per round, restart, undo, 5/10/15 minute hints|Requires improvement|expert-ui.js:10–27 and advanced-config.js:25. Restart permits more rounds. Timer and boards stay local.|
|Three-trial proof and magical key|Requires security improvement|journey-store.js solved and unlock, firestore.rules grant. Only final code checked remotely.|
|Day index and local missed-day decisions|Fully working|rules.js:3–5, tests/gate.mjs and regression.mjs. IST edge tests.|
|Server eligibility and five recoveries|Requires production configuration|firestore.rules:9–29 and journey-store.js recover. Test deployed policy separately.|
|A01–A85 and B01–B85, chronological IDs|Fully working|tools/seed.mjs:6–24, tests/gate.mjs, tests/package.mjs. Bank hash and schedule checked.|
|Private single-question reads and immutable answer transaction|Requires production configuration|journey-store.js question and answer, firestore.rules:51–74. No live database read.|
|Multiline response, review, save, conflict and victory|Partially working|journey-ui.js:48–76, main.js:567–573,606–620. Draft persistence gap. No scoring or retry penalty in this flow.|
|85-key treasure, finale and stage markers|Partially working|rules.js:6–12, main.js:156,586–591, stage-face.js. Some inputs remain local.|
|Stars, lifetime, seven-completion gems, local streaks|Requires database integration|journey-store.js:22–37, royal-rewards.js:17–21. Profile has no wallet ledger.|
|Coin balance or exchange|Missing|rules.js:2 and royal-rewards.js:4–21 use stars and gems. Do not invent a currency.|
|Shop, mystery boxes, gifts, forms, equipping|Requires database integration|royal-rewards.js:4–21, royal-panels.js. Crown 10 at L5, wings 15 at L10, gown 20 at L15, aura 25 at L20. Mystery costs 12.|
|Diary read flags and symbols at 3, 9, 15, 27, 45, 60, 85|Requires database integration|royal-rewards.js:6,15–16. Distinct from personal answer documents.|
|Weekly, park, gold, wish, secret, world, key and ultimate gifts|Requires security improvement|royal-rewards.js:18–21. Claims derive from local state. Park excludes Petal House.|
|Royal 2048, 5 minute board and tiered gifts|Requires database integration|royal-2048.js:1–10, royal-2048-ui.js, main.js:81,589. Thresholds 128/512/1024/2048 earn 1–4.|
|Petal House catches, 250-point tiers through 1,000|Requires database integration|petal-house.js:3–9 and petal-house-ui.js. Independent side game.|
|Park stamps, hunt tokens, private wishes and local discoveries|Requires database integration|activities.js:30–36, main.js:116, sakura-valley.js. Preserve per-account boundaries and avoid silently syncing private wishes.|
|Princess rig, gown, expressions, bunny, fairy, accessories|Requires improvement|living-princess.js:73–157, royal-avatar.js, world.js. Rig tests pass. Seating contact approximate.|
|Third-person, orbit, zoom, overview, auto-follow, touch, gyro, recalibration, sticks and collision|Requires improvement|world.js:190–289, sakura-controls.js, camera-motion.js, explore-navigation.js. Hardware validation pending.|
|Entrance, butterfly guide, invitation, A/B portals, skip, replay and short return|Partially working|royal-flight.js, awakening.js:46–79, expedition.js:40–153. Timing tests pass, continuous device playback unverified.|
|Daylight, weather, moon, birds, fireworks, aurora, petals, lights, magical effects and sound|Requires improvement|environment.js, atmosphere.js, magic-effects.js, cherry-night.js, petal-fireworks.js, world-music.js, royal-score.js. Device audio and frame budgets open.|
|FPS, quality adaptation, pause, WebGL restore and cleanup|Requires improvement|world.js:179,290,339–end, cherry-v101.js. Test prolonged world swaps and context loss.|
|Valley progress, cinematic tour, photo and poses|Partially working|sakura-valley.js, sakura-map.js, VALLEY.md. Local findings, approximate visuals and device coverage.|
|11:11 AM/PM, daily and gift notices|Partially working|main.js:182–202,231,305,429–430. Foreground timers and Notification permission only.|
|Web push subscriptions and background delivery|Missing|public/sw.js has install, activate and fetch only. No sender.|
|Manifest, service worker and offline resources|Partially working|public/manifest.webmanifest, public/sw.js. Single SVG, no authenticated cold-start recovery.|
|Application IndexedDB checkpoint journal and cloud puzzle autosave|Missing|account-storage.js, expert-ui.js and journey-store.js. No first-party IndexedDB calls. SDK-managed browser storage is separate.|
|Admin dashboard, roles, audited admin APIs, automatic database backups|Missing|firebase.json, firestore.rules, tools/seed.mjs, royal-panels.js. QA inspector and privileged seed script are not a dashboard.|
|Search landing, sitemap, robots policy, custom-domain CI|Missing|public/index.html includes a title and JS root. No such automation or metadata files in the checkout.|
|Memory World|Missing|rules.js:1 defines six playable worlds. Separate concept stays parked.|

## World coverage

World mapping comes from rules.js:1, world-design.js, world-landmarks.js, strawberry-town.js and love-park.js. Each world’s rendered experience **Requires improvement** pending device review. All remain part of the release. World 1 has eight original activity registrations including a room, worlds 2 and 3 have six and eight. Worlds 4–6 contain routes, landmarks and levels with no separate activitiesFor entries. Do not count those landmarks as registered rides. Valley actions do not issue daily keys.

### Cherry Blossom Village · 1–15

Landmark types in world-design.js, designFor(0).landmarks — shrine, dreamSwing, cottage, wishing, pond, blossomArch, blossomFountain, blossomCarousel, lanternGarden.

|Activity|ID|Interaction|Status|Registration|
|---|---|---|---|---|
|Blossom Fountain|blossom-show|Start fountain show|Requires database integration|activities.js:5|
|Blossom Carousel|blossom-ride|Board the flower ride|Requires database integration|activities.js:6|
|Wishing Tree|wish|Make a wish|Requires database integration|activities.js:7|
|Royal Tea & Celebration Gazebo|tea|Enter royal gazebo|Requires database integration|activities.js:8|
|Petal Gate|petal|Walk through the petals|Requires database integration|activities.js:9|
|Blossom Lantern Show|lanterns|Release magical lights|Requires database integration|activities.js:10|
|Dream Swing|dream-swing|Ride the Dream Swing|Requires database integration|activities.js:11|
|Petal Shower House|petal-house|Enter house|Requires database integration|activities.js:12|

### Strawberry Café · 16–31

Landmark types in world-design.js, designFor(1).landmarks — grandCafe, macaronShop, gelatoTower, bistro, chocoCascade, berryPatch, sweetMarket, cupcakeCarousel, candyWheel.

|Activity|ID|Interaction|Status|Registration|
|---|---|---|---|---|
|Strawberry Fountain|berry-show|Start syrup show|Requires database integration|activities.js:14|
|Cupcake Carousel|carousel|Board the carousel|Requires database integration|activities.js:15|
|Candy Ferris Wheel|wheel|Board the wheel|Requires database integration|activities.js:16|
|Café Terrace|dessert|Enjoy a dessert|Requires database integration|activities.js:17|
|Berry Hunt|berries|Collect strawberries|Requires database integration|activities.js:18|
|Sweet Market|market|Open dessert surprise|Requires database integration|activities.js:19|

### Love Garden · 32–45

Landmark types in world-design.js, designFor(2).landmarks — Heart lake, Rose swing, Heart fountain, Moon gazebo, Love letter box, Rose arch, Rose garden, Lantern plaza.

|Activity|ID|Interaction|Status|Registration|
|---|---|---|---|---|
|Heart Lake Boat Ride|love-boat|Board the love boat|Requires database integration|activities.js:21|
|Rose Garden Swing|love-swing|Ride the swing|Requires database integration|activities.js:22|
|Heart Fountain|love-fountain|Start water show|Requires database integration|activities.js:23|
|Moonlight Gazebo|love-gazebo|Rest on the rose bench|Requires database integration|activities.js:24|
|Love Letter Postbox|love-letter|Post a private letter|Requires database integration|activities.js:25|
|Rose Arch Walk|love-arch|Walk through the arch|Requires database integration|activities.js:26|
|Rose Treasure Hunt|love-roses|Collect three gems|Requires database integration|activities.js:27|
|Floating Lantern Festival|love-lantern|Release lanterns|Requires database integration|activities.js:28|

### Dream Island · 46–59

Landmark types in world-design.js, designFor(3).landmarks — cave, crystalTower, crystalTower, moonPool, crystalGarden, crystalGarden.

### Princess Kingdom · 60–74

Landmark types in world-design.js, designFor(4).landmarks — palace, vault, vault, royalFountain, bannerGate, royalGarden, royalGarden.

### Birthday Castle · 75–85

Landmark types in world-design.js, designFor(5).landmarks — birthdayPalace, gifts, gifts, cake, balloons, balloons, ribbonGate.

### Additional Cherry routes

|Destination|Action|Status|Evidence|
|---|---|---|---|
|Crystal River|Start boat ride|Partially working|sakura-map.js stops[0], sakura-valley.js tick, VALLEY.md|
|Moon Garden|Sit by the lake|Partially working|sakura-map.js stops[1], sakura-valley.js tick, VALLEY.md|
|Royal Sakura|Circle the tree|Partially working|sakura-map.js stops[2], sakura-valley.js tick, VALLEY.md|
|Butterfly Garden|Follow the gold wings|Partially working|sakura-map.js stops[3], sakura-valley.js tick, VALLEY.md|
|Sky Walk|Look across the valley|Partially working|sakura-map.js stops[4], sakura-valley.js tick, VALLEY.md|
|Waterfall Cave|Explore the grotto|Partially working|sakura-map.js stops[5], sakura-valley.js tick, VALLEY.md|
|Palace Terrace|View the palace|Partially working|sakura-map.js stops[6], sakura-valley.js tick, VALLEY.md|
|Firefly Forest|Call the fireflies|Partially working|sakura-map.js stops[7], sakura-valley.js tick, VALLEY.md|
|Bloom Meadow|Wake the flowers|Partially working|sakura-map.js stops[8], sakura-valley.js tick, VALLEY.md|
|Sunset Seat|Watch sunset|Partially working|sakura-map.js stops[9], sakura-valley.js tick, VALLEY.md|
|Flower Maze|Walk the maze|Partially working|sakura-map.js stops[10], sakura-valley.js tick, VALLEY.md|

### Level register

From advanced-config.js config(n), rules.js worlds and the gate tests. Each row is **Fully working** for configuration and tested local puzzle transitions. Production enforcement is rated separately above. Grid widths are in cells. The two IDs identify separate approved prompts after the same three trials. No solution or personal text is included.

|Day|IST date|World|Title|Difficulty|Circuit|Optics|Questions|
|---|---|---|---|---|---|---|---|
|1|2027-01-01|Cherry Blossom Village|The Forbidden Blossom Gate|Very Hard|8|9|A01 / B01|
|2|2027-01-02|Cherry Blossom Village|The Sakura Vault|Very Hard|8|10|A02 / B02|
|3|2027-01-03|Cherry Blossom Village|The Petal Sanctuary|Very Hard|8|10|A03 / B03|
|4|2027-01-04|Cherry Blossom Village|The Moonflower Tower|Very Hard|8|10|A04 / B04|
|5|2027-01-05|Cherry Blossom Village|The Garden Chamber|Very Hard|8|10|A05 / B05|
|6|2027-01-06|Cherry Blossom Village|The Silk Bridge|Very Hard|8|10|A06 / B06|
|7|2027-01-07|Cherry Blossom Village|The Spring Archive|Very Hard|8|10|A07 / B07|
|8|2027-01-08|Cherry Blossom Village|The Blossom Observatory|Very Hard|8|10|A08 / B08|
|9|2027-01-09|Cherry Blossom Village|The Sakura Labyrinth|Very Hard|8|10|A09 / B09|
|10|2027-01-10|Cherry Blossom Village|The Petal Pavilion|Very Hard|8|10|A10 / B10|
|11|2027-01-11|Cherry Blossom Village|The Moonflower Citadel|Very Hard|8|10|A11 / B11|
|12|2027-01-12|Cherry Blossom Village|The Garden Portal|Very Hard|8|10|A12 / B12|
|13|2027-01-13|Cherry Blossom Village|The Silk Workshop|Very Hard|8|10|A13 / B13|
|14|2027-01-14|Cherry Blossom Village|The Spring Temple|Very Hard|8|10|A14 / B14|
|15|2027-01-15|Cherry Blossom Village|The Blossom Hall|Very Hard|8|10|A15 / B15|
|16|2027-01-16|Strawberry Café|The Strawberry Gate|Expert|9|10|A16 / B16|
|17|2027-01-17|Strawberry Café|The Sugar Vault|Expert|9|10|A17 / B17|
|18|2027-01-18|Strawberry Café|The Cocoa Sanctuary|Expert|9|10|A18 / B18|
|19|2027-01-19|Strawberry Café|The Vanilla Tower|Expert|9|10|A19 / B19|
|20|2027-01-20|Strawberry Café|The Berry Chamber|Expert|9|10|A20 / B20|
|21|2027-01-21|Strawberry Café|The Caramel Bridge|Expert|9|10|A21 / B21|
|22|2027-01-22|Strawberry Café|The Honey Archive|Expert|9|10|A22 / B22|
|23|2027-01-23|Strawberry Café|The Strawberry Observatory|Expert|9|10|A23 / B23|
|24|2027-01-24|Strawberry Café|The Sugar Labyrinth|Expert|9|10|A24 / B24|
|25|2027-01-25|Strawberry Café|The Cocoa Pavilion|Expert|9|10|A25 / B25|
|26|2027-01-26|Strawberry Café|The Vanilla Citadel|Expert|9|10|A26 / B26|
|27|2027-01-27|Strawberry Café|The Berry Portal|Expert|9|10|A27 / B27|
|28|2027-01-28|Strawberry Café|The Caramel Workshop|Expert|9|10|A28 / B28|
|29|2027-01-29|Strawberry Café|The Honey Temple|Expert|9|10|A29 / B29|
|30|2027-01-30|Strawberry Café|The Strawberry Hall|Expert|9|10|A30 / B30|
|31|2027-01-31|Strawberry Café|The Sugar Lighthouse|Expert|9|10|A31 / B31|
|32|2027-02-01|Love Garden|The Rose Gate|Advanced Expert|9|11|A32 / B32|
|33|2027-02-02|Love Garden|The Heart Vault|Advanced Expert|9|11|A33 / B33|
|34|2027-02-03|Love Garden|The Promise Sanctuary|Advanced Expert|9|11|A34 / B34|
|35|2027-02-04|Love Garden|The Love Letter Tower|Advanced Expert|9|11|A35 / B35|
|36|2027-02-05|Love Garden|The Evergreen Chamber|Advanced Expert|9|11|A36 / B36|
|37|2027-02-06|Love Garden|The Ribbon Bridge|Advanced Expert|9|11|A37 / B37|
|38|2027-02-07|Love Garden|The Cupid Archive|Advanced Expert|9|11|A38 / B38|
|39|2027-02-08|Love Garden|The Rose Observatory|Advanced Expert|9|11|A39 / B39|
|40|2027-02-09|Love Garden|The Heart Labyrinth|Advanced Expert|9|11|A40 / B40|
|41|2027-02-10|Love Garden|The Promise Pavilion|Advanced Expert|9|11|A41 / B41|
|42|2027-02-11|Love Garden|The Love Letter Citadel|Advanced Expert|9|11|A42 / B42|
|43|2027-02-12|Love Garden|The Evergreen Portal|Advanced Expert|9|11|A43 / B43|
|44|2027-02-13|Love Garden|The Ribbon Workshop|Advanced Expert|9|11|A44 / B44|
|45|2027-02-14|Love Garden|The Cupid Temple|Advanced Expert|9|11|A45 / B45|
|46|2027-02-15|Dream Island|The Moon Gate|Master|10|11|A46 / B46|
|47|2027-02-16|Dream Island|The Tide Vault|Master|10|11|A47 / B47|
|48|2027-02-17|Dream Island|The Cloud Sanctuary|Master|10|11|A48 / B48|
|49|2027-02-18|Dream Island|The Pearl Tower|Master|10|11|A49 / B49|
|50|2027-02-19|Dream Island|The Starlight Chamber|Master|10|11|A50 / B50|
|51|2027-02-20|Dream Island|The Dream Bridge|Master|10|11|A51 / B51|
|52|2027-02-21|Dream Island|The Mist Archive|Master|10|11|A52 / B52|
|53|2027-02-22|Dream Island|The Moon Observatory|Master|10|11|A53 / B53|
|54|2027-02-23|Dream Island|The Tide Labyrinth|Master|10|11|A54 / B54|
|55|2027-02-24|Dream Island|The Cloud Pavilion|Master|10|11|A55 / B55|
|56|2027-02-25|Dream Island|The Pearl Citadel|Master|10|11|A56 / B56|
|57|2027-02-26|Dream Island|The Starlight Portal|Master|10|11|A57 / B57|
|58|2027-02-27|Dream Island|The Dream Workshop|Master|10|11|A58 / B58|
|59|2027-02-28|Dream Island|The Mist Temple|Master|10|11|A59 / B59|
|60|2027-03-01|Princess Kingdom|The Crown Gate|Grandmaster|10|12|A60 / B60|
|61|2027-03-02|Princess Kingdom|The Royal Vault|Grandmaster|10|12|A61 / B61|
|62|2027-03-03|Princess Kingdom|The Sapphire Sanctuary|Grandmaster|10|12|A62 / B62|
|63|2027-03-04|Princess Kingdom|The Palace Tower|Grandmaster|10|12|A63 / B63|
|64|2027-03-05|Princess Kingdom|The Regal Chamber|Grandmaster|10|12|A64 / B64|
|65|2027-03-06|Princess Kingdom|The Throne Bridge|Grandmaster|10|12|A65 / B65|
|66|2027-03-07|Princess Kingdom|The Scepter Archive|Grandmaster|10|12|A66 / B66|
|67|2027-03-08|Princess Kingdom|The Crown Observatory|Grandmaster|10|12|A67 / B67|
|68|2027-03-09|Princess Kingdom|The Royal Labyrinth|Grandmaster|10|12|A68 / B68|
|69|2027-03-10|Princess Kingdom|The Sapphire Pavilion|Grandmaster|10|12|A69 / B69|
|70|2027-03-11|Princess Kingdom|The Palace Citadel|Grandmaster|10|12|A70 / B70|
|71|2027-03-12|Princess Kingdom|The Regal Portal|Grandmaster|10|12|A71 / B71|
|72|2027-03-13|Princess Kingdom|The Throne Workshop|Grandmaster|10|12|A72 / B72|
|73|2027-03-14|Princess Kingdom|The Scepter Temple|Grandmaster|10|12|A73 / B73|
|74|2027-03-15|Princess Kingdom|The Crown Hall|Grandmaster|10|12|A74 / B74|
|75|2027-03-16|Birthday Castle|The Candle Gate|Legendary|11|13|A75 / B75|
|76|2027-03-17|Birthday Castle|The Birthday Vault|Legendary|11|13|A76 / B76|
|77|2027-03-18|Birthday Castle|The Wish Sanctuary|Legendary|11|13|A77 / B77|
|78|2027-03-19|Birthday Castle|The Gift Tower|Legendary|11|13|A78 / B78|
|79|2027-03-20|Birthday Castle|The Golden Chamber|Legendary|11|13|A79 / B79|
|80|2027-03-21|Birthday Castle|The Celebration Bridge|Legendary|11|13|A80 / B80|
|81|2027-03-22|Birthday Castle|The Diamond Archive|Legendary|11|13|A81 / B81|
|82|2027-03-23|Birthday Castle|The Candle Observatory|Legendary|11|13|A82 / B82|
|83|2027-03-24|Birthday Castle|The Birthday Labyrinth|Legendary|11|13|A83 / B83|
|84|2027-03-25|Birthday Castle|The Wish Pavilion|Legendary|11|13|A84 / B84|
|85|2027-03-26|Birthday Castle|The Gift Citadel|Legendary|11|13|A85 / B85|

## Additional systems and dormant paths

|Capabilities|Status|Code evidence and preservation decision|
|---|---|---|
|Key art, kingdom chests, collection and 85-key opening|Requires database integration|mini-ui.js KeyArt and KeyCollection, main.js:556–557,597 and rules.js:6–8. Keep earned keys separate from answered days.|
|Legacy match, collect, hunt, swap, sequence, order, memory, path, bridge, code and maze engines|Partially working|mini-ui.js:11 onward and minigames.js include these cases. main.js:17–19 uses art and config. main.js:605 mounts ExpertGame. No active daily MiniGame mount found. Preserve legacy assets without counting these as eleven extra required trials.|
|Older answer-checking puzzle generator and hint UI|Requires improvement|puzzles.js:4–8 and puzzle-ui.js are outside the current entry graph. Quarantine from production content generation. They are not the approved personal banks.|
|Tea Time, Cut Cake, Blow Candles, Celebrate and Open Gift|Partially working|royal-gazebo.js:2–7, world.js gazeboAction and main.js:117. Nested experiences with their own timers, not separate stage unlocks.|
|Petals, Fireflies, Floating Lanterns, Butterflies, Aurora Sky, Heart Rain, Golden Sun Rays, Rainbow, Fireworks, Princess Aura, Magical Mist, Shooting Stars and Magical Bubbles|Requires improvement|effect-settings.js:1–3, magic-effects.js and world.js. Low, Medium, High and Ultra effect intensity are distinct from rendering quality. Check each combination on phones.|
|Original, Blossom, Ruby, Rose and Celestial Princess, Royal Queen and Eternal Queen|Requires database integration|royal-rewards.js:5,14, royal-avatar.js and royal-panels.js. Form selection follows kingdom completion. Preserve unlock IDs and old item aliases.|
|Sound, language, camera, weather, visual settings and backup import/export|Requires improvement|royal-panels.js:11, main.js:596–605, royal-backup.js:6–8. Keep device-specific quality and sensor consent local. Sync only appropriate preferences.|
|QA diagnostics and local preview of light, growth and shooting star|Partially working|tools/studio.js, main.js:273 and sakura-valley.js menu. These do not grant administrative authority. A simulated growth count is not a production unlock.|
