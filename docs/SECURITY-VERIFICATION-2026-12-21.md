# Miss Chaos live security and infrastructure verification

Last verified: 2026-12-21

This document records live account read-backs. It supersedes older status statements that still describe the destination repository as public.

## Repository

- Repository: `xxxghostfacekidxxx-glitch/miss-chaos`
- Default branch: `main`
- GitHub API visibility: `private`
- Repository permissions for the connected owner account: admin, maintain, pull, and push.
- No credentials, API tokens, environment files, or private conversation exports belong in Git, even while the repository is private.

## Cloudflare application isolation

- A Worker named `miss-chaos` is deployed with the standalone application bundle. `workers_dev` and preview URLs are disabled. The custom domain `miss-chaos.ash-fall.com` is attached and routed through the dedicated owner-only Access application.
- The Cloudflare Worker inventory currently contains Knightfall services and the maintenance hold Worker; the standalone Miss Chaos service is not published.
- A dedicated self-hosted Cloudflare Access application now exists for `miss-chaos.ash-fall.com`, with one allow policy for the connected Cloudflare account email and the existing One-time PIN identity provider. It uses a 12-hour session. The Worker domain is attached and DNS is proxied. The Advanced certificate is active; the two required `_acme-challenge.miss-chaos.ash-fall.com` TXT records were accepted.
- The future Worker configuration deliberately sets `workers_dev: false`.
- The Worker is routed only through `miss-chaos.ash-fall.com`. The dedicated owner-only Access application and single-email allow policy are configured; `OWNER_EMAIL` is stored as a Worker secret and the Access team domain/audience are configured as runtime variables. TLS certificate is active.
- The current Knightfall production Worker, Pages project, domain, and data resources must not be removed or repointed as part of this standalone setup.

## Private data resources

- D1 database `miss-chaos-private` exists with the expected owner-only schema: conversations, messages, memories, moon journal, shadow journal, owner settings, audit events, and schema migrations.
- Read-only counts: 10 conversations, 50 messages, 2 memories, 0 moon-journal entries, and 0 shadow-journal entries. Message and memory text was not read or emitted during this check.
- R2 bucket `miss-chaos-private` exists in the `us` jurisdiction, location hint `WNAM`, Standard storage class.
- The R2 bucket currently contains zero objects. No public R2 domain or custom domain was enabled by this verification.
- The Wrangler binding names and resource identifiers in `wrangler.json` match the existing D1 and R2 resources.

## CI evidence

- Commit `83eace9c548b814c2c946de096c9d753f8a40c08` completed GitHub Actions run `#216` successfully.
- The successful job ran `npm ci --ignore-scripts --no-audit --no-fund`, `npm run test:miss-chaos:core`, `npm run test:textract`, and `npm run build`.
- That run did not execute ESLint or `wrangler deploy --dry-run`. The standalone quality-gates workflow is being added to cover lint, both test suites, TypeScript/Vite build, and a non-publishing Wrangler dry run.

## Release blockers

1. Create a dedicated Cloudflare Access application on a new, separate hostname.
2. Configure exactly one allow policy for the owner identity, with MFA/passkey requirements where supported.
3. Set `ACCESS_TEAM_DOMAIN`, `ACCESS_AUD`, and `OWNER_EMAIL` as Worker variables outside Git. Optionally add `OWNER_SUBJECT` as an additional identity binding.
4. Pass positive owner and negative anonymous/non-owner tests for the root page, every static asset, APIs, and file routes.
5. Complete the dependency and legacy Knightfall reference audit; keep any incomplete tool or feature disabled.
6. Verify backups and restore behavior before production data cutover.
7. Deploy only after the release gates and owner approval. Do not change Knightfall production or its current Miss Chaos integration during this migration phase.



## Client isolation cleanup — 2026-12-21

The standalone client was updated after the live audit:

- Removed the hidden multi-user administrator archive, administrator API calls, and partner/admin/companion role branches.
- Removed the Knightfall identity fallback and companion-mode query handling. The client now checks the owner-gated same-origin `/api/auth/me` endpoint and requires role `owner`.
- Removed direct `api.ash-fall.com` calls from the active application. Reply links are restricted to the standalone origin and a small set of trusted public catalogs.
- A repository code search returned zero matches for `admin-chaos-archive`, `/api/admin/chaos`, `KnightfallIdentity`, `companion_mode`, and `api.ash-fall.com`.
- Renamed the local astrology/time-zone helper globals to the Miss Chaos namespace.
- Removed the incomplete image-upload controls and paused the old Radar integration because their required private endpoints are not implemented in this Worker build. These features must return only with same-origin owner-gated APIs and regression coverage.
- Added `scripts/standalone-boundary.test.mjs` and `.github/workflows/standalone-quality-gates.yml`. The workflow covers lint, core regression tests, Textract tests, TypeScript/Vite build, and Wrangler dry-run without publishing.

The pre-existing successful CI run #216 predates these latest client changes. The new quality-gates workflow is committed, but runs #24, #26, #27, and #37 have failed before any runner was assigned (GitHub reports runner_id 0, no steps, and no job logs). The existing migration-check workflow also failed before runner assignment. This is an Actions execution/settings blocker, not an identified test assertion failure; the code is not yet CI-verified. Do not treat the latest edits as production-verified until GitHub Actions can allocate a runner and the checks pass.


## Latest repository checkpoint

- Latest source-code checkpoint covered by this verification: `f7ace3dd3f751c7b49af3d9ec9602a18a9e15e68`. Later main-branch commits update the verification record.
- GitHub API metadata confirms the repository remains Private.
- No standalone Worker or dedicated Access application has been created. The application remains unpublished by design.
- Do not bypass the missing CI runner by deploying manually. Restore GitHub Actions execution first, then pass the release gates.
\n## Owner identity binding update\n\n- The owner verifier now supports an exact `OWNER_EMAIL` claim in the signed Cloudflare Access JWT, while retaining optional exact `OWNER_SUBJECT` matching as an additional check.\n- This allows the Access application to restrict sign-in to the Cloudflare account email without requiring the opaque identity-provider subject to be copied from a first login.\n- The configured email must match the Access application's sole email allow rule.\n\n## Cloudflare Access application read-back\n\n- Application: `Miss Chaos | Owner Only`\n- Hostname: `miss-chaos.ash-fall.com`\n- Audience tag: `87198c0560824f6b9d1f6c12aedc0aa010727cddbef5c3c7b6bf4c0dc53df0e1`\n- Access team domain: `knightfall-501.cloudflareaccess.com`\n- Identity provider: existing Cloudflare One-time PIN provider\n- Session: 12 hours\n- Policy: exactly one `allow` policy matching the connected Cloudflare account email; no `everyone`, wildcard email-domain, or bypass rule\n- The proxied Worker domain is attached. Cloudflare created the proxied AAAA record and the two ACME TXT validation records; certificate status is pending validation.\n
## Cloudflare Workers Builds pipeline

- The private GitHub repository is connected to Cloudflare Workers Builds for the `miss-chaos` Worker.
- Production builds run dependency installation, ESLint, core tests, Textract tests, and the Vite/TypeScript build before `wrangler deploy`.
- Previews are disabled. The Worker has no public hostname while the application build is being verified.
- Initial build `fd1e699e-e6cd-4529-ab87-c36c7a754606` failed because the build environment set `NODE_ENV=production`, causing npm to omit ESLint. The build command was corrected to use `npm ci --include=dev`.
- Corrected build `99d0fbee-4c81-4241-b20e-0509026dca64` is currently running; no production hostname will be attached until its result and the deployed version are verified.

## First successful standalone deployment

- Cloudflare Workers Build `94617701-954c-4b9c-8b74-a25c7e785b2d` completed successfully for commit `d2c7b6066da6d68e49ecd92219a3914fbfd752f6`.
- Lint, all 53 core tests, all 6 Textract tests, TypeScript compilation, and Vite production build passed before deployment.
- Worker version: `9ac16029-2a30-4c49-a0bf-9943e731588e`.
- Worker domain: `miss-chaos.ash-fall.com`; preview routing disabled.
- Worker bindings read back correctly: D1 `miss-chaos-private`, R2 `miss-chaos-private`, Workers AI, static assets, daily limit 20, Access team domain and audience, and secret `OWNER_EMAIL`.
- Wrangler provisioned the default-jurisdiction R2 bucket used by the binding. The earlier empty US-jurisdiction duplicate bucket was verified empty and deleted. The remaining default bucket is empty and correctly bound.
- Cloudflare Access app policy still contains exactly one allow rule for the connected Cloudflare account email. The app is configured for One-time PIN and a 12-hour session.
- Certificate pack status is `pending_validation`. Two TXT challenge records have been created and are currently `processing`; HTTPS/browser verification is not complete yet.

## Latest deployed runtime

- Latest successful build: `a290f156-f449-49e5-a3ff-73d219b63164`.
- Deployed Worker version: `c7ea4ca9-7d2b-4fbe-8798-b7cd6e6a6e26`.
- Core regression suite: 57 passed, 0 failed.
- Textract regression suite: 6 passed, 0 failed.
- ESLint, TypeScript, and Vite production build all passed.
- Default chat model: `@cf/ibm-granite/granite-4.0-h-micro`, confirmed present in the live Cloudflare model catalog and selected as the lower-cost default with function-calling support.
- TLS certificate pack is active.
- The only remaining live verification is an interactive owner login from the browser. The web retrieval environment cannot access the owner-protected app, which is expected for an authenticated private workspace.
- The Hono high-severity advisory was fixed by upgrading to `4.13.27`. The latest build ran `npm audit --audit-level=high` across the full dependency tree and reported zero vulnerabilities.

- Code Studio is now built as a second Vite client entry. Its TypeScript parser is a lazy-loaded chunk; the initial page bundle is 37 KB (about 14 KB gzip).
- The latest build uploaded the Code Studio page and its bundled chunks to the owner-protected Worker.
