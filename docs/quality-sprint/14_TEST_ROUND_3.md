# Test Round 3

## Final review artifact

The generated targets were compared with their static SHA-256 maps and API digests. The independent review directory extracted from HMK-ForYouVerse-Staging-Local-Review.zip matched build/staging. A loopback HTTP server served that extraction to tests/static-quality.py with outbound requests blocked. All eight login-width checks, the six-entry installation cache and offline recovery passed. The archive contains no Functions bundle. Live Google sign-in, Cloudflare headers, DNS or TLS were not exercised.

| Build | Version | Static files |
|---|---|---:|
| local | 54e6f7afd94bfab2 | 144 |
| staging | 964b8d08fa6e45d6 | 145 |
| production | 9f286498823c468b | 145 |

Reproduce only in a fresh extracted directory using Node 24. Install dependencies with npm ci --ignore-scripts. Run node ops/verify.mjs --review-production, node ops/prepare-staging.mjs --review, node tests/artifact-quality.mjs and node ops/manifest.mjs. The positive production rehearsal uses dummy IDs and is never a deployable release. Six deliberately wrong environment combinations were rejected. The private bank digest is compared against the original and question text is excluded from every generated public file. Verify checks imports and the effective overlay including transformed worker. The artifact test independently checks output paths, project, terrain, canonical image, sitemap, noindex and forbidden contents.

Wrangler 4.176.0 compiled the catch-all Pages Functions entry locally with metrics disabled. The compiler warned about ambient proxy settings and showed a CLI migration notice. No CLI migration or publish action was taken. The review build directory and Functions output are excluded from private source packaging. The source is recovered by verifying SHA256SUMS after extraction. The public review bundle must remain local. The private bundle must never be uploaded as web content.

A clean source extraction reproduced the static hashes and passed the offline dependency install, candidate and legacy Node tests, Functions compilation and checks against the reviewed directories. See evidence/validate.txt. Final packaging verifies the full SHA256SUMS, compares source directories with that extraction, and rebuilds the local and staging versions. The external digest list covers the two ZIPs, the evidence report archive and the offline HTML gallery. The gallery embeds only review media and is independent of game startup.
