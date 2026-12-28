# Configuration Verification

Local checks use Node 24.22.3 and synthetic app IDs. The staging project must equal her-magical-kingdom-staging with origin https://staging.foryouverse.in and production must equal her-magical-kingdom with https://foryouverse.in. Issuer, audience, Auth domain and QA flags are checked. An active legacy domain search covered ops, public, site, overlay, server and functions. Historical notes refer to earlier proposals.

Canonical, social image and sitemap use the target host. /game redirects to /play/. /admin/ is separate. Play manifest scope and start are ./ under /play/. No indexing approval was assumed. Both targets retain noindex. Local static testing does not emulate Pages redirects, TLS or header enforcement.

The available package was missing the approved override. Applied @grpc/grpc-js 1.14.7 and regenerated its lock with scripts disabled. npm audit returned zero vulnerabilities on this dependency tree at the time of testing. That result excludes the separately installed Wrangler test CLI. No forced remediation or major upgrades. The build still checks 129 public inputs. New modules are explicit extras. Source manifests and build manifests serve different purposes.
