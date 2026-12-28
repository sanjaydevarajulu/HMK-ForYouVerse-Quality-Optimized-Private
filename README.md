# For You Verse · Private quality candidate (Supabase edition)

**Local evaluation only.** This branch uses the available HMK-P01-P17-Private.zip. It cannot replace the unavailable December staging source. Do not overwrite C:\HMK or upload this archive. The private bank is inside. See [the acceptance decision](docs/quality-sprint/18_FINAL_ACCEPTANCE_REPORT.md) and [resume checkpoint](docs/quality-sprint/17_DEPLOYMENT_RESUME_CHECKPOINT.md) before using older notes. Firebase has been replaced by Supabase Auth + Postgres behind the existing `/api/v1` rules; see [Supabase migration](docs/SUPABASE_MIGRATION.md) for the full setup, project creation and seeding guide.

## Supabase local-first start

1. Use Node.js 24 LTS in a new folder such as C:\HMK-quality. Install dev dependencies with `npm ci --ignore-scripts` when you want to run builds or checks.
2. Create a Supabase project (or run `supabase start` with Docker) and apply `supabase/migrations/20261221000001_hmk_docs.sql`. Enable Email and Google providers, add the redirect URLs, and copy the Project URL + anon/publishable key. Keep the database password and service-role key server-side; never paste them into chat or commit them. Step-by-step hosted setup: [docs/SUPABASE_MIGRATION.md](docs/SUPABASE_MIGRATION.md).
3. Copy `ops/supabase.env.example` to `.env.supabase.local` (ignored by git) and fill `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `DATABASE_URL` and `RECEIPT_SECRET`. The scripts below load this file automatically.
4. Seed the private bank and invite the owner/players. Sign in once to obtain the Auth UID, then:
   `node tools/supabase-seed.mjs apply --owner <OWNER-UID> --invite <PLAYER-UID> --allow-remote`
5. Run `npm run start:supabase`, open http://127.0.0.1:3131/play/ and sign in with Google or email/password. Admin is at http://127.0.0.1:3131/admin/ (owner sign-in within the last 5 minutes).

## Practice rehearsal (no accounts)

1. Extract into a new folder such as C:\HMK-quality. Use Node.js 24 LTS. Keep existing player and staging folders untouched.
2. In Command Prompt, enter the extracted folder containing package.json. Run the following for a disposable session.

```bat
cd /d C:\HMK-quality
set HMK_TEMP=1
node ops/build.mjs local
node server/local.mjs
```

3. Once the terminal prints its loopback address open http://127.0.0.1:3131/play/ and select **Enter practice kingdom**. No Google account or password is needed. Use synthetic responses only. Stop with Ctrl+C. For persistent local practice the existing START-WINDOWS.cmd writes .rehearsal.local. Never share or tunnel it.
4. For development checks install dependencies with `npm ci --ignore-scripts`. Run `npm run test:candidate`, `npm test`, `node tests/domain-origin.mjs`, `node tests/valley.mjs`, `node tests/quality-budget.mjs` and `node tests/assets-quality.mjs`. `tests/supabase.mjs` is part of `npm test` and needs no live project. The inert staging review has no usable Supabase login.

Historical instructions below describe earlier candidate behavior. The quality-sprint reports take precedence.

---

# Her Magical Kingdom · P01–P17 private rehearsal

**Private owner copy.** Includes the original approved personal question bank and server puzzle material. Keep this ZIP on a trusted device. Never upload it or the public/ source tree to Pages, GitHub or a public file service.

## Open the updated game

1. Extract the ZIP fully. Open the HMK folder.
2. Use Node.js 24 LTS. No npm install or Supabase credentials are needed for practice.
3. On Windows double-click START-WINDOWS.cmd. On Mac or Linux run `sh START-MAC-LINUX.sh`. Alternatively run `npm start` from the extracted folder.
4. Open **http://127.0.0.1:3131/play/** in Chrome or Edge after the terminal prints the rehearsal address. Refresh if the launcher opened it too early. Choose **Enter practice kingdom**. No password or Google sign-in. Keep the terminal open. Ctrl+C stops it.
5. At the map choose Exit world, then Start 3 trials. Use pretend answers. This is a local practice profile shared by everyone who can run the server on this computer. It saves responses in plain text in .rehearsal.local. Never enter private answers during testing.
6. Open http://127.0.0.1:3131/admin/ to inspect synthetic UID `practice`. The owner account is automatic on loopback only. Never tunnel or expose this server.
7. The default simulated day is 1. To try day 16 stop the server, then run `HMK_DAY=16 npm start` in Bash or `$env:HMK_DAY=16; npm start` in PowerShell. Use 0 for prelaunch or 86 for the first day after the campaign. The saved branch stays locked. For another independent rehearsal extract to a fresh folder and use a separate browser profile. Do not delete an existing save.
8. To return to the older all-level sandbox only, run `python3 -B tools/local.py 3122` then open http://127.0.0.1:3122/?qa=1 and use `saran` for both fields. This separate baseline does not exercise the new API.

The game requires a local server. Opening an HTML file directly or visiting the link from a different device will not start it. The local API uses one desktop loopback origin. No public preview has been created.

## Release decision

**NO-GO for live use.** Read [the 17-phase tracker](docs/PHASES.md), [test evidence](docs/CANDIDATE_TESTS.md), [operations and rollback](docs/OPERATIONS.md) and [owner checklist](docs/APPROVAL.md). These supersede deployment advice in historical documents. Launch, browsing real records, enabling push, paid services and account changes remain on hold. The private rehearsal is an isolated working candidate based on V123 and Sakura Valley V2. No production gate has been accepted.

## Source map

- public/ is the historical game source and licensed assets. The legacy project configuration has been removed in this copy. tools/package.py and the legacy seed writer are retired.
- overlay/ contains candidate replacement modules. ops/build.mjs assembles an enumerated artifact into build/local or a separate review target. Edit overlay versions where present. Build output is disposable.
- server/ contains domain, HTTP, Supabase Auth/Postgres adapter, local Supabase server, push helpers, terrain and loopback entry. functions/api/v1/ is the unlaunched Pages entry. site/ contains the landing and admin surfaces. supabase/ holds the migration, seed placeholder and CLI config; tools/supabase-seed.mjs and tools/supabase-dev.mjs are the Supabase CLIs.
- private/journey-questions.json is owner input. ops/manifest.mjs checks its version. tests/ contains local checks. docs/architecture and docs/PROJECT_AUDIT.md preserve the Phase 0 rationale. Some legacy QA media and old one-click tools are intentionally omitted to keep this archive small.
- The Firebase rules, emulator harnesses and `server/cloud.mjs` were removed in the Supabase migration. Historical docs/architecture files still describe the earlier Firebase design; [docs/SUPABASE_MIGRATION.md](docs/SUPABASE_MIGRATION.md) describes the current backend.
- Convenience scripts: `npm start` (practice rehearsal), `npm run start:supabase` (Supabase local server), `npm run build:dev|build:staging|build:production`, `npm run test:supabase`, `npm run test:candidate`, `node ops/verify.mjs`.
