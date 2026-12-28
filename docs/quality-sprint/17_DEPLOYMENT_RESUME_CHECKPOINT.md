# Deployment Resume Checkpoint

> **Update (Supabase local-first migration):** This candidate has since replaced Firebase Auth/Firestore with Supabase Auth + Postgres behind `/api/v1`. The inventory below records the owner-reported December 19 staging/production state and must not be changed without authorization. Binding names for the migrated candidate are `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `DATABASE_URL`, `RECEIPT_SECRET`, `ORIGIN`, `MODE` and `QA=off` (see [../SUPABASE_MIGRATION.md](../SUPABASE_MIGRATION.md) and `ops/environment.example`). Deployment remains on **HOLD**.

**December 19 checkpoint supplied by the owner. All external work stays on HOLD.** The following inventory is owner-reported. No remote state was read or changed.

| Component | Preserve |
|---|---|
| Pages and host | hmk-staging at staging.foryouverse.in, production foryouverse.in |
| Firebase | her-magical-kingdom-staging and separate her-magical-kingdom |
| Limiter | LIMIT service binding to hmk-staging-limit. Confirm the deployed Worker supports the source call LIMIT.limit({key}) before release. |
| Secret names | RECEIPT_SECRET, AUTH_WEB_KEY, PRIVATE_KEY. PUSH_SECRET is optional in this branch. No values belong in the ZIP. |
| Existing authorization | TESTERS UID list retained externally. Staging Auth, Google provider, web app, service identity and Datastore role reported configured. Keep MAINTENANCE on and QA off. |

Do not repeat nameservers, registration, IAM setup, secret creation or billing. The earlier archive uses its own binding names in ops/environment.example. Reconcile the real private source and nine owner-configured variables by name before changing anything. Keep the local quality folder separate until that merge is reviewed.

## Local commands for this candidate

In Windows Command Prompt, enter the extracted branch and run the inert build. Wrangler 4.176.0 compiled the Functions locally in Linux from an isolated CLI installation. If using npx ensure the reviewed CLI is already installed to avoid an unintended download.

```bat
cd /d C:\HMK-quality
node ops/prepare-staging.mjs --review
npx wrangler pages functions build functions --outdir build\functions-check
```

With the existing authorized web configuration in HMK_WEB_CONFIG the build-only command is `node ops/prepare-staging.mjs`. Without --review it has not been run with live identifiers. build/functions-check is separate from build/staging. This archive is not an upload instruction.

## Owner resume sequence after the hold is lifted

Only after reconciling C:\HMK and obtaining authorization, the owner's expected first commands are shown for reference.

```bat
cd /d C:\HMK
npx wrangler pages functions build functions --outdir build\functions-check
nslookup -type=ns foryouverse.in 1.1.1.1
```

The Pages build syntax was tested locally. The Windows shell and nslookup were not run. DNS activation, certificate and TLS checks, deployed indexes, owner and invitation authorization, protected staging question setup, API connectivity, cloud save/resume, cross-device permissions, rollback rehearsal and physical-device acceptance remain. Preserve the live maintenance hold. No public indexing, staging or production release is authorized.
