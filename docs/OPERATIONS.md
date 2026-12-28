# Quality branch operations

Deployment is on hold. Use [the December checkpoint](quality-sprint/17_DEPLOYMENT_RESUME_CHECKPOINT.md). The primary staging archive was unavailable. Do not substitute this branch for the owner's deployment folder. Use the older runbook for historical context only. Do not reconfigure completed services.

> **Supabase edition (local first).** In this candidate, Firebase Auth/Firestore and the Firebase Admin API have been replaced by Supabase Auth + Postgres behind the unchanged `/api/v1` rules. See [SUPABASE_MIGRATION.md](SUPABASE_MIGRATION.md) for creating a project, applying `supabase/migrations/20261221000001_hmk_docs.sql`, seeding the private bank with `tools/supabase-seed.mjs`, and running locally with `npm run start:supabase`. All live deployment, account, paid-service and DNS actions below remain on hold.

---

# Owner runbook · hold all external actions

## Local recovery and independent storage

Stop the rehearsal server before backing up. Keep a copy of the full source in an independently encrypted offline location and a second controlled location. Record the SHA-256 digest separately. Store recovery keys separately from the files. Use a password manager to inject a unique high-entropy HMK_BACKUP_PASSWORD locally. Never use chat, source control or command-line arguments for its value.

From the extracted project, after the first persistent save, run these only on the local rehearsal.

```sh
node ops/recovery.mjs inspect .rehearsal.local
node ops/recovery.mjs backup .rehearsal.local rehearsal.enc
node ops/recovery.mjs restore rehearsal.enc isolated.local
node ops/recovery.mjs inspect isolated.local
```

Require identical digests and zero quarantined or legacy entries. Restore refuses existing output. Validate a separate copy in isolation before making a cutover. The receipt MAC key, identity configuration, private bank, encryption keys, browser drafts and original media are separate dependencies. Preserve .rehearsal-key.local securely when relocating a rehearsal. Never publish it. Browser Settings exports device state separately. A recent login allows the private response export, which writes readable JSON. Encrypt it promptly and remove exposed copies. Never import a browser backup as authority for completed answers.

For real cloud recovery, appoint an operator and agree on acceptable data loss, restoration time and retention first. Inventory Auth UID mappings without passwords, the Supabase Postgres `public.hmk_docs` rows (`path`, `data`, `updated_at`), bank versions, RLS policies/grants, environment bindings and audit. Prepare an approved consistent export (or freeze all writers by holding `LOCK TABLE hmk_docs IN EXCLUSIVE MODE`), drain retries and reconcile receipts. Export with per-UID counts, independent hashes, encryption and controlled storage. Compare in an isolated Supabase project before enabling any replacement. Live exporter, verified Auth recovery, credentials and operator access are outstanding. Managed backups/exports may require billing. Keep billing off. Never place `DATABASE_URL`, its password or the `service_role` key in chat, logs or git; browsers only ever receive the project URL and public anon/publishable key.

## Source and environment

The untouched checkout and private Phase 0 checkpoint remain independent. In a private clone verified against the intended remote, compare against V123 before creating a reconciliation branch. Suggested commands for an authorized operator after reviewing history and staging only permitted content follow. Do not push this archive, private banks, historical solutions, exports or test logs. The existing puzzle verifier source needs a controlled private build input before publishing source to Git.

```sh
git status --short
git remote -v
git switch -c review/kingdom-api
git diff --cached --stat
git diff --cached --check
# Only after reviewed commit and separate push authorization
git push -u origin review/kingdom-api
gh pr create --base main --head review/kingdom-api --draft
```

Review tests/preflight-example.yml before enabling it. Pin approved actions by commit, require owner approval, protect bank bindings, disallow untrusted branches and check remaining free CI minutes. Commit only redacted release metadata.

Create a disposable Supabase project only after approval. Register a separate project for staging if needed, configure Supabase Auth Email/Password and Google (web client with authorized JavaScript origin and `https://<PROJECT-REF>.supabase.co/auth/v1/callback` redirect URI), enable manual linking, and set the Site URL and exact redirect URLs (`http://127.0.0.1:3131/play/`, `https://staging.foryouverse.in/play/`, `https://foryouverse.in/play/`). Embed only the project URL and public anon/publishable key in browser builds. Apply `supabase/migrations/20261221000001_hmk_docs.sql` so `public.hmk_docs` has RLS enabled with no browser policies and no privileges for `public`, `anon` or `authenticated`; only the server connection (`service_role` or the Postgres role in `DATABASE_URL`) may read/write. Keep the database password, `DATABASE_URL`, `RECEIPT_SECRET` and the `service_role`/secret key server-side only. Restrict test accounts; staging supports the `TESTERS` Auth UID allowlist. Require server-controlled `invited/{uid}.enabled` and `roles/{uid}` with `active: true` and `role: owner`; bootstrap the first owner with `tools/supabase-seed.mjs` from a verified local operator session, never from email alone. Test SQL privilege/RLS denial and API denial separately, and test rollback of the migration, server and build together.

Use ops/environment.example for Supabase binding names (`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `DATABASE_URL`, `RECEIPT_SECRET`, `ORIGIN`, `MODE`, `QA`), a dedicated restricted preview, and different project credentials, encryption secrets and receipt keys per environment. The staging hostname is a proposal. Matching public Supabase URL/anon key and runtime Supabase project must be independently verified. Generate with npm run build:staging in a clean directory. The static root would be build/staging only, plus the independently reviewed Functions entry. Never publish build/local, build/dev or public/. Require tests of Functions limits, CSP (`connect-src` only to the project and self), rate limiting, alternate host/origin denial, redirects, old SW migration and no-store. Keep deployment on hold and MAINTENANCE on until rehearsals are authorized. A built tree does not authorize deployment.

## Launch and rollback

1. Record existing DNS, MX, TXT, CAA, TTL, DNSSEC, nameservers, cert status, Auth domains, releases, schema, bank digest, rules and contacts. Confirm ownership and annual renewal cost of thewish4u.in. No purchase authorized.
2. After approval coordinate DNSSEC and nameserver changes without breaking mail. Verify apex certificate, www redirect and HTTPS before HSTS. Restrict previews and pages.dev. Verify the OAuth callback on supported browsers. Keep staging secrets isolated.
3. Freeze writes. Verify a consistent backup and restore drill. Apply only approved additive changes, reconcile counts and pending receipts, publish a matched API, rules and static release with maintenance enabled. Require a separate explicit live decision and test account scope.
4. Smoke test shell, account denial, consent, both device contexts, cloud persistence, rollback and admin audit. Monitor error rates, failures, quotas and browser timings. Open invitations only after final sign-off. For data or authorization defects freeze writes immediately, preserve audit records and reconcile accepted commands. Revert only compatible code and policy. Never automatically restore an old database over newer progress.
5. If the owner approves public indexing, remove noindex only for authorized public pages, confirm canonical URLs and responses, verify a Search Console domain property via approved TXT record, submit sitemap.xml and inspect the apex. Keep private routes noindex and authenticated. Ranking and appearance dates are outside operator control.

## Continuity

Proposed owner reviews include daily failed saves, authorization anomalies and quota usage during launch, weekly backup checks, monthly restore rehearsal and dependency review, quarterly access rotation review and independent domain renewal checks 60 and 30 days before expiry. No recurring job exists. Escalate any confirmed duplicate charge, answer mismatch, unauthorized read or lost save immediately. Restrict operational data to identifiers and outcome classes. Agree on support contacts, deletion requests and safe portability before inviting real users. Preserve access to confirmed memories after 26 March. Decide late recovery and retirement before enabling any new post-season progression.
