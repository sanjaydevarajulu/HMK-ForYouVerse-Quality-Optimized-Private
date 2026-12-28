# Her Magical Kingdom V123

**The Living Princess and The Royal Awakening 2.0 share one web project.** Both journeys use the same princess and travel through the real Cherry Blossom Park. The journey stays locked across the 85 days. No game installation is required.

**Keep this project private.** The full release and local rehearsal package contain the approved personal questions. Only the Cloudflare Public Only archive or the contents of `public/` belong on a static host. Do not publish the whole ZIP or commit it to a public repository. Neither Firebase nor Cloudflare was deployed.

## Local rehearsal

Unzip the project. In the folder containing this README, run the following command with Python 3. No model download, package installation or Firebase account is needed for rehearsal.

```sh
python3 tools/local.py
```

Open [private rehearsal](http://127.0.0.1:3122/?qa=1). Enter `saran` for both test fields. Keep this loopback server on the test computer. Stop it with Ctrl+C. The test identity is shared with V122 local saves when you reuse the same browser and origin. Use a new browser profile for a fresh choice. No real player credentials belong here.

- Select A or B and confirm. The invitation and unlimited decision time precede the 60-second journey. A locked returning player gets the short transition. A device set to reduce motion also receives the shorter transition.
- Choose **Skip Intro** during playback to go to the checkpoint. To replay, use **Exit world → Settings → Replay Royal Awakening**. Finish or exit any active attraction first.
- Expand **Atelier** in the upper left for private timeline controls. After gameplay starts, open it for camera, pose, light and wind controls. Use **Back to game** to release the inspection camera.
- The test account can select all stages. Finish the engineering trials to read the corresponding original prompt. Practice mode keeps completion flags locally and discards submitted text. Use dummy answers. An operator with access to the private package can read its full bank.
- For a production-like login use the regular URL without the query. Google and email authentication require the existing project configuration, allowed domains, an invited account and Firestore access. The standalone public archive has no rehearsal server or inspector.

See [the implementation guide](docs/TECHNICAL.md), [test results](docs/TESTING.md), [visual review](docs/VISUAL.md), [measurements](docs/PERFORMANCE.md) and [rollback](docs/CHANGELOG.md). Historical notes in `docs/v122/` and `docs/history/` describe previous builds.

## Operator setup for an approved release

1. Confirm the intended Firebase project, region, Spark plan, authorised browser domains, Google and email/password providers, Firestore availability and free quotas. Stop if a step requires a paid plan. Keep the existing public client configuration consistent with that project. Never add an Admin credential to JavaScript, Git or a ZIP.
2. Back up existing rules and any existing data. Review `firestore.rules` against other apps in the same database. The supplied complete ruleset denies unrelated client access by default. Merge any independent policies deliberately. A broader overlapping allow rule can defeat these protections.
3. Run the local tests in [Testing](docs/TESTING.md). Authenticate the Firebase CLI as an authorised maintainer only when deployment is separately approved. From this project directory the rules-only release command is `firebase deploy --only firestore:rules --project PROJECT_ID`. No deployment is part of the rehearsal.
4. Use the intended player's exact Authentication UID. You can obtain it from Firebase Authentication after a first sign-in. An uninvited account gets an access message and can sign out or retry. No A/B choice is displayed while access is unknown.
5. Validate the approved JSON with `node tools/seed.mjs` using Node 24. This reads locally and performs no writes. After explicit authorisation, use a trusted operator machine with Application Default Credentials outside this tree, an appropriate restricted service account and the Firebase Admin SDK. Review the command below before running it. Replace both PROJECT_ID entries and PLAYER_UID. The tool checks that the project IDs match. Confirm that an emulator environment variable is absent for an approved real release.

```sh
npm install --no-save --package-lock=false firebase-admin@13
HMK_APPROVED_PROJECT=PROJECT_ID node tools/seed.mjs --apply PROJECT_ID PLAYER_UID
```

This single batch sets 170 protected question documents, 85 protected six-digit solutions and one invitation. Repeating it overwrites those seeded documents. For additional players, create only `invited/{uid}` with boolean `enabled` true through trusted administration. Setting it false revokes application access. The tool never writes to `users`. Keep the question file, credentials and answers private. No paid functions, analytics or client admin permissions are required.

6. Only after authorisation, configure Cloudflare Pages for static assets with output directory `public` and no build command, or use the separate web-only ZIP with `index.html` at its root. Verify that the origin is authorised in Firebase, HTTPS works, test mode is absent and private files are unreachable. For a private birthday experience, keep hosting access restricted as well. Firebase rules protect data, while web assets and the login page are visible to visitors with site access.
7. Validate with test accounts in a controlled environment and test target phones before the intended **1 January 2027 IST** launch. The production route requires a connection for authentication, membership, choice, prompts and durable submissions. The PWA caches the local shell and assets. A closed-site 11:11 notification service remains outside this patch.

## Data and migration

- The account document `users/{uid}` is created once by transaction. It stores the UID, journey, server selection time, immutable lock, intro flag, last update, current checkpoint, solved keys, completion and recovery history. Firestore reads used for admission go to the server. When an interrupted player has a lock, the short transition resumes that profile even if the intro flag is still false. No replay or switch endpoint is provided.
- A submitted answer is an immutable document at `users/{uid}/answers/{day}`. Its transaction must append the same day to the owner profile. Existing text wins on retries or races. Client reads require the invited owner. Trusted database administrators have privileged access. There is no end-to-end encryption. Drafts use session memory and are lost on reload, account exit or sign-out. Responses retain formatting and Unicode, with a 12,000 UTF-16 unit field limit. Only empty responses are rejected. A player may write “Prefer not to answer”.
- Day 1 starts at midnight in India on January 1. Day 85 is March 26. Earlier days require a recovery, five total and at most one per IST day. The UI uses the device clock. Rules use server time. A changed device clock cannot grant a future question. After day 85 the existing missed-day recovery logic continues.
- The unmodified approval file lives at `private/journey-questions.json`. The seed adds a journey field to each copy in Firestore. Players fetch a single eligible prompt. There is no list permission. The game verifies the actual network, mirrors and entered code before requesting a key. Rules enforce membership, route, date, the seeded six-digit solution, key and transaction linkage. The browser still runs the circuit and laser checks. This is not server-side move verification. An invited user with a modified client and a known solution could bypass those two simulations on an eligible day.
- The original device storage keys remain in place. Old QA stars, items, stamps, completed days and puzzle boards remain local. They do not fabricate private answers or authorise cloud keys. A legacy solved board without a recorded code requires re-entry of that code. Old earned stars remain intact when an overlapping date receives a letter. A newly completed day earns three stars once, with the existing seventh-day gem rhythm, diary and celebration. The production birthday condition uses all 85 submitted days and the release date.
- Signed-in devices restore cloud keys, submitted milestones, earned daily stars and checkpoint. Cosmetics, unsubmitted trials, local activity stamps, purchases and non-journey settings remain in the original device save. Backups do not contain personal answers or override the authoritative journey. A pre-existing account save can be exported before restoring a different local backup. Legacy recovery use still limits that device. The server knows only recoveries made through v122.
- The package contained no independent admin interface or prior Firestore sync. Existing Firebase account linking remains available. Administrative provisioning uses the trusted SDK and console.

See [Changes and rollback](docs/CHANGELOG.md), [test instructions and results](docs/TESTING.md) and [browser captures](docs/screenshots/).
