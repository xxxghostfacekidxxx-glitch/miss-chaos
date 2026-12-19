# Miss Chaos migration status

Last updated: 2026-12-18

## Direction

Miss Chaos is being extracted from Knightfall into an independent application. Knightfall remains preserved as the source/archive. The new platform is intended for one human owner (Ronnie) and Miss Chaos only.

## Safety boundaries

- Do not copy credentials, API tokens, private keys, environment files, production secrets, or secret values into Git.
- Do not copy member accounts, member messages, staff records, Samantha/Isis workspace data, or private personal archives into this repository.
- Treat the current GitHub repository as PUBLIC until GitHub visibility is independently verified as Private. Code copied here is therefore publicly readable.
- Old Osiris/Isis role documentation is historical source material only. The new access model supersedes it: one owner identity, no member, staff, partner, or public accounts.
- Keep production databases, KV namespaces, R2 buckets, and the original Knightfall deployment intact until export, import, checksums, row/object counts, and restore tests are complete.
- No automatic model self-authorization, unrestricted code execution, secret access, or deployment. Tool use and releases remain allowlisted, audited, and owner-approved.

## Imported from Knightfall

### Documentation
- docs/MISS-CHAOS-INDEPENDENT-CORE.md
- docs/MISS-CHAOS-TEXTRACT.md
- docs/MISS-CHAOS-RESEARCH-FLEET.md
- docs/MISS-CHAOS-66-RESEARCH-CORPS.md
- docs/MISS-CHAOS-VERIFIED-SCRIPTS.md
- docs/MISS-CHAOS-STANDALONE-CODING.md
- docs/MISS-CHAOS-OSIRIS-ISIS-FIELD-GUIDE.md
- docs/MISS-CHAOS-EXPERIENCE-ROADMAP.md
- docs/MISS-CHAOS-PRIVATE-WORKSPACES.md
- docs/MISS-CHAOS-INDEPENDENT-MODEL.md
- docs/MISS-CHAOS-ORIGINAL-MODEL.md

### Application and runtime source
- public/miss-chaos.html
- public/miss-chaos-dock.js
- public/miss-chaos-radar.js
- public/miss-chaos-guide-core.mjs
- public/miss-chaos-native-v3.mjs
- public/chaos-textract.mjs
- backend/chaos-independent-runtime.mjs
- backend/src/chaos-companion.mjs
- backend/src/chaos-integration-dispatch.mjs

### Tests
- backend/chaos-independent-runtime.test.mjs
- scripts/miss-chaos-native-v3.test.mjs
- scripts/chaos-textract.test.mjs

## Next migration phases

1. Import remaining Miss Chaos UI, CSS, persona, guide, tool, OCR vendor, and backend modules with their dependency manifests.
2. Import test fixtures and CI workflows, then restore runnable test commands in this repository.
3. Replace Knightfall/member authentication and role assumptions with owner-only authentication and explicit tool capabilities.
4. Inventory Cloudflare Workers, Pages, D1, KV, R2, AI bindings, domains, schedules, and secret names without exposing secret values.
5. Export data to protected backups; migrate only owner-approved Miss Chaos data; verify counts and checksums.
6. Deploy the standalone Miss Chaos application to a separate hostname only after authentication, tests, and storage are verified.
7. Verify all public Knightfall entry points, including Pages preview/deployment hostnames, before declaring the shutdown complete.

## Current state

- Source repository: xxxghostfacekidxxx-glitch/Knightfall (preserved).
- Destination: xxxghostfacekidxxx-glitch/miss-chaos.
- The destination's GitHub visibility was last observed as PUBLIC. Do not put secrets or private data here until visibility is changed and rechecked.
- ash-fall.com/* and *.ash-fall.com/* are routed to the existing offline Worker.
- The Pages project knightfall and its knightfall.pages.dev host remain deployed and require a separate access restriction or shutdown decision.
- No production database, KV namespace, R2 bucket, or existing secret has been deleted or rotated.
- This is a source-code migration in progress, not a completed production cutover.