# Supabase migration (local first)

This edition replaces Firebase Authentication, Firestore and the Firebase Admin/identity backend with:

| Layer | Before | Now |
|---|---|---|
| Browser sign-in | Firebase Auth SDK from gstatic | Bundled `@supabase/supabase-js` (`public/vendor/supabase.js`), Supabase Auth (Google + email/password, linking, password reset) |
| Browser transport | Firebase Firestore SDK transactions | Same `/api/v1/*` command API via `overlay/src/sync.js` (IndexedDB outbox, idempotent commands) |
| Server entry | `functions/api/v1/[[path]].js` + `server/cloud.mjs` (Firebase token check + Firestore REST) | `functions/api/v1/[[path]].js` + `server/supabase.mjs` (GoTrue user lookup + Postgres transactions) |
| Database | Firestore + security rules | Supabase Postgres table `public.hmk_docs` with RLS and no browser policies |
| Local backend | — | `server/supabase-local.mjs` (`npm run start:supabase`), plus the unchanged `npm start` practice rehearsal |
| Admin | Firebase token + admin API | Supabase session token + `/api/v1/admin` (`site/admin/owner.js`, `ops/identity.js`) |

Game rules, calendar, trials, answers, wallet/shop/gifts, activities, recoveries, admin actions and push leases are unchanged in `server/domain.mjs`. The database stores the same document paths the domain already uses (`tx.get(path)` / `tx.set(path, value)`).

## 1. Data model and security

`supabase/migrations/20261221000001_hmk_docs.sql` creates:

- `public.hmk_docs(path text primary key, data jsonb not null, updated_at timestamptz not null)`.
- Row Level Security enabled with **zero policies**, and all privileges revoked from `public`, `anon` and `authenticated`. Only the server connection (project owner / `service_role`) can read or write.
- The browser never talks to Postgres directly. It only calls Supabase Auth with the public anon/publishable key and our own `/api/v1` with the access token.

Every API write runs in one Postgres transaction with `LOCK TABLE hmk_docs IN EXCLUSIVE MODE`, so concurrent commands are serialized exactly like the old transaction loop. Domain errors surface as 400/403/404/409; database timeouts/serialization failures map to 503/409.

The table is server-only and can be queried from the Supabase SQL editor or Dashboard → Table Editor as the project owner.

**Existing Firebase data is not imported automatically.** A new Supabase project starts with empty player data. Accounts created in Supabase Auth receive new Auth UIDs, so players sign in to the new project and an owner invites their new UID with `tools/supabase-seed.mjs`. The 170-question bank is re-seeded from `private/journey-questions.json` by the same tool. If saved player progress from an old Firestore project must be carried over later, export it separately, map each old Firebase UID to the new Supabase Auth UID and import `users/<uid>/*` rows into `hmk_docs` only after an approved backup/rollback check; do not seed `solutions/*`.

## 2. Create a hosted Supabase project (one time)

No Supabase project exists yet. Follow these steps when you are ready to create one:

1. Sign in at <https://supabase.com/dashboard> and create a new project. Choose an organization, a region close to your players, and a strong database password. Keep the database password in a password manager; never paste it into chat or commit it.
2. Open **SQL Editor → New query**, paste the contents of `supabase/migrations/20261221000001_hmk_docs.sql`, and run it. Confirm `hmk_docs` exists under **Table Editor** and RLS is enabled.
3. Open **Authentication → URL Configuration**:
   - **Site URL**: `https://staging.foryouverse.in` (or `http://127.0.0.1:3131` for local-only use; change later for production).
   - **Redirect URLs**: add each exact URL the browser returns to:
     - `http://127.0.0.1:3131/play/`
     - `https://staging.foryouverse.in/play/`
     - `https://foryouverse.in/play/`
4. Open **Authentication → Providers**:
   - **Email**: enable. Set minimum password length to 6 (the login page validates 6 characters). Decide whether to require email confirmation. Without confirmation, email sign-up signs the user in immediately; with confirmation, the user sees "Confirm your email" until they click the link.
   - **Google**: enable and paste a Google OAuth **Web application** client ID and secret. In Google Cloud Console → APIs & Services → Credentials, create the client with:
     - Authorized JavaScript origins: `https://<PROJECT-REF>.supabase.co`
     - Authorized redirect URI: `https://<PROJECT-REF>.supabase.co/auth/v1/callback`
5. Open **Authentication → Settings** and enable **manual linking** (needed for "Connect Google account" / "Set a login password" on an existing account).
6. Open **Project Settings → API** (or **Data API**) and copy:
   - **Project URL** (`https://<PROJECT-REF>.supabase.co`)
   - **anon / publishable key** (`anon` JWT or `sb_publishable_...`). This key is public by design and is embedded in the built browser app.
   - Never copy the `service_role` / secret key or the database password into browser code, chat or git.
7. Open **Connect** and copy a Postgres connection string. For a serverless/Node API use the **Transaction pooler** (port 6543) URL, or the **Session pooler** (port 5432). It looks like:
   `postgresql://postgres.<PROJECT-REF>:<PASSWORD>@aws-0-<REGION>.pooler.supabase.com:6543/postgres`
   URL-encode special characters in the password. This string is a server secret (`DATABASE_URL`).

### Local Supabase stack (optional alternative)

If Docker is installed on the development machine you can run the same schema locally without a hosted project:

```sh
supabase start          # prints API URL http://127.0.0.1:54321 and the local anon key
supabase db reset       # applies supabase/migrations/* and supabase/seed.sql
```

Local connection defaults: `SUPABASE_URL=http://127.0.0.1:54321`,
`DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:54322/postgres`.
`supabase/config.toml` disables email confirmation for local testing and leaves Google disabled; email/password works immediately. Use the local anon key shown by `supabase status` (do not commit it).
Docker and the Supabase CLI are not required for the hosted-project path above, and neither is installed in this environment.

## 3. Configure this repository locally

Create `.env.supabase.local` in the repository root (ignored by git via `.env*`) from `ops/supabase.env.example`:

```dotenv
SUPABASE_URL=https://<PROJECT-REF>.supabase.co
SUPABASE_ANON_KEY=<anon-or-publishable-key>
DATABASE_URL=postgresql://postgres.<PROJECT-REF>:<PASSWORD>@aws-0-<REGION>.pooler.supabase.com:6543/postgres
RECEIPT_SECRET=<64 hex characters>
ORIGIN=http://127.0.0.1:3131
# RATE_LIMIT=240
```

Generate `RECEIPT_SECRET` once with:

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

The `server/supabase-local.mjs` / `tools/supabase-dev.mjs` / `tools/supabase-seed.mjs` scripts load `.env.supabase.local` automatically (existing process environment wins). `HMK_ENV_FILE` can point at a different file.

## 4. Seed questions, owner role and invitations

The private question bank stays out of the built site and out of git. `tools/supabase-seed.mjs` validates it against the pinned SHA-256 hash and writes only server-side to `hmk_docs`:

```sh
node tools/supabase-seed.mjs validate
node tools/supabase-seed.mjs apply --owner <OWNER-AUTH-UID> --invite <PLAYER-AUTH-UID> --allow-remote
node tools/supabase-seed.mjs invite <AUTH-UID> [--owner] --allow-remote
node tools/supabase-seed.mjs revoke <AUTH-UID> --allow-remote
```

- `apply` writes the 170 `questions/A01…B85` documents (with `bankVersion`), `invited/<uid>` entries and the `roles/<uid>` owner document. It never writes `solutions/*` or player data.
- Remote database writes are refused unless `--allow-remote` is passed; local loopback Postgres needs no flag. Use `--db <url>` to override `DATABASE_URL`. Without `apply --allow-remote`, the script exits with no remote changes.
- How to get an Auth UID: have the person sign in once at `/play/`. Until invited, the game shows "Invitation required", but Supabase Authentication → Users now lists the account; copy its UUID. Then run `apply --owner <that-uuid>` (for the owner) or `invite <that-uuid>`. The owner re-runs `invite` for each additional player.
- The owner account should sign in again after seeding. Admin actions and private memory export require a recent sign-in (within 5 minutes, matching `server/domain.mjs`); the server derives `auth_time` from the token's `amr` timestamp.

## 5. Run the Supabase-backed app locally

```sh
npm run start:supabase
```

This loads `.env.supabase.local`, builds the allowlisted `build/dev` artifact with the public Supabase URL/key injected into `play/src/cloud-config.js`, and starts `server/supabase-local.mjs` on `http://127.0.0.1:3131`.

- Game: `http://127.0.0.1:3131/play/` — Google, email/password, account linking, password reset and remember-me come from Supabase Auth.
- Admin: `http://127.0.0.1:3131/admin/` — uses the same Supabase session; must be an invited owner with a sign-in in the last 5 minutes.
- The server accepts only the configured origin, rejects alternate hosts/origins, and exposes `GET/POST /api/v1/*` with the same headers as before (`Authorization: Bearer <access token>`, `Idempotency-Key`, `If-Match`).

The original no-account rehearsal still works unchanged:

```sh
npm start    # build/local + server/local.mjs, synthetic "Enter practice kingdom"
```

## 6. Builds and deployment (kept separate, still on hold)

`node ops/build.mjs dev|staging|production` injects `play/src/cloud-config.js`:

- `dev`: requires `HMK_SUPABASE_URL` (or `SUPABASE_URL`) as a `https://*.supabase.co` URL or `http://127.0.0.1:<port>` / `http://localhost:<port>`, plus `HMK_SUPABASE_ANON_KEY` (or `SUPABASE_ANON_KEY`) at least 20 characters. No `HMK_QA` requirement.
- `staging` / `production`: require `https://<ref>.supabase.co`, the 20+ character public key, pinned `HMK_ORIGIN` (`https://staging.foryouverse.in` / `https://foryouverse.in`) and `HMK_QA=off`.

Server-side bindings for the Function (`functions/api/v1/[[path]].js`), shown in `ops/environment.example`:

`MODE` (`local|staging|production`), `ORIGIN`, `QA=off`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `DATABASE_URL`, `RECEIPT_SECRET` (at least 32 characters), optional `PUSH_SECRET` and `TESTERS` (comma-separated Auth UIDs allowed in staging). Only `MODE=local` permits a loopback Supabase URL and loopback `ORIGIN`.

Deployment notes for later (not part of local-first work):

- The Function imports `pg`; a Cloudflare Pages/Workers deployment needs Node compatibility (`nodejs_compat`) and either a Hyperdrive binding / TCP-capable Postgres connection string. Alternatively host the same `server/supabase.mjs` handler on any Node host with `DATABASE_URL`.
- `site/_headers` CSP now allows `connect-src 'self' https://*.supabase.co`; the old gstatic/Firebase frames were removed.
- `ops/prepare-staging.mjs` supports `--review` with inert Supabase identifiers for offline builds; real staging needs `HMK_SUPABASE_URL` and `HMK_SUPABASE_ANON_KEY`.
- Deployment remains **NO-GO / HOLD** per `README.md` and the quality-sprint docs until the owner explicitly approves a release.

## 7. Checks

```sh
npm ci --ignore-scripts
npm test                       # gate, v123, regression, package, Supabase adapter tests
npm run test:supabase          # Supabase env/GoTrue/serialized Postgres/API/seed checks (mocked, no project needed)
npm run test:candidate         # full game-rule rehearsal on the in-memory store
node tests/domain-origin.mjs   # synthetic Supabase origin/project/503 boundary
node ops/verify.mjs            # deterministic local/dev/staging builds + rejected build envs
node tests/valley.mjs
node tests/quality-budget.mjs  # needs build/local (run after npm test / ops/build.mjs local)
node tests/assets-quality.mjs
```

`tests/supabase.mjs` covers: environment validation; GoTrue `/auth/v1/user` header/claim binding, expiry/anon/mismatch/outage denials and `amr` auth timestamps; the serialized Postgres transaction adapter with a fake `pg` pool (read-your-writes, upserts, rollback, error mapping, SSL options, rate limit); the full `/api/v1` journey over HTTP (journey race, three trials, single-question scope, Unicode answer, replay receipts, stale revision conflict, memories, admin role/recent-auth, revocation); and the seed plan. A live hosted project is still needed for real Google OAuth, email delivery, network RLS checks and restart evidence.
