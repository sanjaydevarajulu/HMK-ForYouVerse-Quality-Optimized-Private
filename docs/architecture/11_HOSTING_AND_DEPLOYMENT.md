# 11 HOSTING AND DEPLOYMENT

Her Magical Kingdom · Phase 0 · 17 December 2026 · Planning only, pending approval

[Report index](01_PROJECT_AUDIT.md) · [Next](12_IMPLEMENTATION_ROADMAP.md)

## Release design, no deployment performed

The desired public host is thewish4u.in. Confirm ownership, expiry, existing DNS, email records and budget before any change. A new domain cannot be assumed free. During the hold keep private preview or localhost only. Do not transfer nameservers, enable a plan, link GitHub or alter Firebase in this phase.

|Path|Behavior and caching|
|---|---|
|/|Public static introduction with consented artwork, title, description, accessible text, canonical https://thewish4u.in/ and social metadata. No names, private dates, gameplay data or photos.|
|/play/|Authenticated game shell. Noindex and revalidate HTML. Cache only same-origin versioned assets.|
|/play/sw.js|Narrow scope, revalidate on every check. Handle a previous root worker explicitly.|
|/api/v1/*|Functions route only. No HTML fallback, no CDN caching. Private, no-store, JSON errors and request IDs.|
|/admin/|Noindex, no-store, separate minimal shell. API independently authorizes every action.|
|/robots.txt and /sitemap.xml|Only public canonical URLs in sitemap. Crawlers must be able to see noindex where used. Robots is never access control.|

### Git and Cloudflare workflow

1. Owner confirms Saran1260/Kingdom is private and the correct destination. Compare its actual head with both local trees. Preserve V105, V123, uncommitted V2 and all licences. Import through a reviewed branch only after approval. Scan history for personal data and secrets. Exclude private banks, test HTML, operator credentials, backups, screenshots, vendor caches and emulator data.
2. Pin build runtime, lockfile and CI actions. Require review, clean checkout tests, rules emulation and a negative publication test. Assemble an allowlisted dist tree, scan for solution data and prompt matches in a restricted job, verify MIME types, hashes, route list, size budget and missing assets. No real data in fork builds. Version manifests must tie code, policy, assets, schema and private content revision together.
3. Use one deployment method with least-privilege GitHub access and restricted preview secrets. Protect preview hosts and prevent alternate pages.dev URLs from becoming an unguarded copy. No production Firebase access in preview. Keep generated static output separate from functions/ and explicitly restrict Functions routing. Never upload the complete private ZIP.
4. Add the apex as a Pages custom domain only after owner approval. Verify Cloudflare zone and apex requirements, DNSSEC and mail continuity, certificate issuance, HTTPS and redirect behavior. Verify OAuth allowlist, popup, reset links and cross-origin resource loading on that origin. Avoid a second branded host.
5. Serve nosniff, strict referrer policy, frame-ancestors none and carefully scoped permission policy for motion sensors. Validate Google popup with same-origin-allow-popups where needed. Stage HSTS only after HTTPS validation. Apply headers to Functions responses separately. Use a CSP compatible with three.js assets, workers, Firebase and the import map. Test HTML errors, unauthorized API responses and stale workers.
6. For search, submit only the approved public page through owner-verified Search Console and inspect canonical choice. No ranking or indexing guarantee. A fully private decision removes search from launch scope.
7. For PWA, supply tested maskable and standard sizes, install only a small shell and selected LOD, cache assets on demand and keep current and previous release versions through handoff. Never cache login, API or sensitive content. Offer an update when checkpoints are safe. Test offline launch, old worker, device storage eviction and scope migration.

### Push and incident response

With consent, register one subscription per installation. Keep Firebase Auth separate from delivery. Proposed Web Push uses VAPID secrets in a trusted sender and an optional scheduled Worker. Verify provider compatibility on free plans first. 11:11 IST corresponds to 05:41 and 17:41 UTC. Use a per-device event ID for push and foreground deduplication, short expiry, quiet preferences and generic lock-screen content. The scheduled job must not scan the entire user base every minute. Handle denied permissions, invalid subscriptions and iOS installation requirements.

Record previous deployment and configuration identifiers, DNS values, worker cache and compatible schema. Rehearse reverting the static release and API together. If data contracts differ, enter maintenance and replay accepted receipts before reopening. Never undo production data by reverting Git alone. See 13 for restore drill.
