# Miss Chaos

**An independent, owner-only AI platform.**

Miss Chaos is being extracted from Knightfall into a standalone Cloudflare Worker application. Knightfall remains the primary community platform and production site; it retains the Miss Chaos entry point/integration until the separate application has passed its security and release gates.

## Current implementation

This repository is no longer an empty scaffold. It contains:
- A Vite + React client shell and standalone experience styles.
- A Hono Worker entry point at `src/worker/index.ts`.
- Fail-closed Cloudflare Access owner authentication.
- Owner-scoped D1 conversation, message, memory, journal, and settings APIs.
- A private R2 binding for owner files and a Workers AI binding.
- Independent inference routing, astrology/transit calculations, research rosters, and Textract/OCR modules.
- Migration and regression tests, with build/check scripts in `package.json`.
- A single-owner UI cleanup that removes multi-user admin surfaces and legacy Knightfall API calls. Image analysis and Radar are currently paused until their private same-origin endpoints are implemented.

The standalone application is deployed at `https://miss-chaos.ash-fall.com` behind Cloudflare Access. The repository is private, `workers.dev` and preview URLs are disabled, and the Worker independently verifies the owner email in the signed Access JWT. The release build now runs `npm audit --audit-level=high` as a blocking gate before lint, tests, and production compilation. Hono is pinned to patched version `4.13.27`. The Cloudflare Workers Builds pipeline now blocks on `npm audit --audit-level=high` and reports zero vulnerabilities after Hono was patched to `4.13.27`. The latest Cloudflare Workers Build for current `main` commit `3ceb5fa23ca76f86f38eff071ea3ba6ef8aac9b1` passed `npm audit` (zero vulnerabilities), ESLint, 78 core tests, 6 Textract tests, TypeScript, Vite, and deployment. It is deployed at 100%; the current Worker version and deployment record are tracked in `docs/MIGRATION-STATUS.md`. GitHub Actions remains separately blocked before runner allocation (`runner_id: 0`, no steps/logs); its exact account/repository cause is not confirmed. Code Studio is a separate bundled page; its TypeScript parser is lazy-loaded only when code inspection or formatting is used. Owner browser login and end-to-end acceptance remain outstanding. Image analysis and Radar are intentionally paused, and the R2 file API is not yet implemented.

## Start here

- `docs/SECURITY-VERIFICATION-2026-12-21.md`
- `docs/MIGRATION-STATUS.md`
- `docs/OWNER-ONLY-SECURITY-MODEL.md`
- `docs/OWNER-ACCESS-SETUP.md`
- `docs/MISS-CHAOS-INDEPENDENT-CORE.md`
- `docs/MISS-CHAOS-EXPERIENCE-ROADMAP.md`
- `docs/MISS-CHAOS-TEXTRACT.md`
- `docs/MISS-CHAOS-RESEARCH-FLEET.md`

## Security and repository visibility

GitHub repository visibility was independently verified as **PRIVATE** on 2026-12-21. Keep secrets and private exports out of Git regardless of visibility:
- Do not commit credentials, tokens, secret values, environment files, production exports, personal conversations, or private archives.
- Keep owner identity values in Cloudflare Worker secrets/variables, never in Git.
- The standalone Worker is deployed only at `miss-chaos.ash-fall.com` behind its dedicated owner-only Cloudflare Access application. Keep `workers_dev` and preview URLs disabled; do not add a public route.
- `"private": true` in `package.json` is unrelated to GitHub repository visibility.

## Development

```sh
npm ci
npm run lint
npm run test:miss-chaos:core
npm run test:textract
npm run check
```

The configured Worker uses `wrangler.json`, `src/worker/index.ts`, the `miss-chaos-private` D1 database, and the `miss-chaos-private` R2 bucket. Cloudflare Access is configured for `miss-chaos.ash-fall.com`; the Worker sets `workers_dev: false` deliberately. The Cloudflare release pipeline has passed against current `main`; the remaining release acceptance is an interactive owner login, anonymous/non-owner denial checks, and end-to-end browser smoke tests. GitHub Actions' runner-allocation issue remains separately unresolved.
