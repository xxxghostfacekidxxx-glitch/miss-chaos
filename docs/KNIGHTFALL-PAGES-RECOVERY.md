# Knightfall Pages shutdown and recovery record

Captured 2026-12-18 before taking the direct Pages hostname offline.

## Project configuration snapshot

- Cloudflare account: Knightfall
- Pages project: knightfall
- Default hostname: knightfall.pages.dev
- Custom hostnames: ash-fall.com and www.ash-fall.com
- Source repository: xxxghostfacekidxxx-glitch/Knightfall
- Production branch: main
- Build command: node scripts/pages-release-guard.mjs
- Output directory: public
- Build caching: enabled
- Build image: v3
- Compatibility date: 2026-10-05
- Usage model: standard
- Smart placement: enabled
- Production auto-deploy: enabled before shutdown
- Preview deployments: all branches before shutdown

## Recovery source

The original Knightfall source repository is preserved at:
https://github.com/xxxghostfacekidxxx-glitch/Knightfall

The Miss Chaos extraction is being developed at:
https://github.com/xxxghostfacekidxxx-glitch/miss-chaos

To restore the old Knightfall Pages site later, recreate the Pages project named knightfall, reconnect the source repository, set production branch main, build command node scripts/pages-release-guard.mjs, output directory public, compatibility date 2026-10-05, and reattach the custom domains only after the site is intentionally made public again.

## Shutdown scope

The Pages project and its deployments are being removed to close the direct knightfall.pages.dev public entry point. This removes Pages deployment artifacts/history and project settings, but does not delete the GitHub source repository, DNS zone, D1 databases, KV namespaces, R2 buckets, or the separate maintenance Worker. The ash-fall.com zone remains pointed at the maintenance Worker routes.

Do not recreate or reconnect the Pages project during the private Miss Chaos migration.

## DNS record recovery snapshot

Before the public HTTP records were removed:
- apex ash-fall.com CNAME -> knightfall.pages.dev (proxied)
- www.ash-fall.com CNAME -> knightfall.pages.dev (proxied)
- api.ash-fall.com AAAA -> 100:: (proxied)

Those three web/API records were removed to make the old hostnames fail DNS resolution rather than serve even a maintenance page. MX, SPF, DKIM, DMARC, Resend, and other mail-verification records were left intact. The Worker routes remain installed as defense-in-depth if web records are recreated by mistake.
