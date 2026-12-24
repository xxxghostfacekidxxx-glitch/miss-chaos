# Miss Chaos

**An independent, owner-only AI platform.**

Miss Chaos has been extracted from Knightfall into its own Cloudflare Worker application. Knightfall remains the separate community platform; it retains a narrow entry-point redirect and rollback source, not ownership of the standalone assistant's conversations or private workspace.

## Live application

- App: https://miss-chaos.ash-fall.com
- Runtime: Cloudflare Worker `miss-chaos`, behind the dedicated Cloudflare Access application.
- Identity: one owner identity only. The Worker verifies the signed Access JWT before serving static assets or API routes and fails closed when configuration or authentication is missing.
- Storage: US-jurisdiction D1 database `miss-chaos-private` and private R2 bucket `miss-chaos-private`.
- Model access: Cloudflare Workers AI through the Worker binding.
- Worker previews and `workers.dev` are disabled.

The standalone application includes the React/Vite workspace, owner-only conversations and messages, private memories and journals, private file upload/list/download/delete, local Textract OCR/PDF reading, image analysis, astrology/transits, Moon and Shadow Radar, research rosters, and the coding/creative workspaces. Chat responses currently use a bounded non-streaming fallback; a standalone arcade catalog is not part of this release.

## Repository visibility

The GitHub repository is currently **public**. Its visibility was changed on 2026-12-24 to restore GitHub-hosted Actions runner availability. This means the source code and documentation are publicly readable. It does **not** make the application public: Cloudflare Access and the Worker owner gate still protect the live app.

Never commit credentials, tokens, secret values, environment files, private conversations, personal archives, production exports, or database backups. Keep owner identity values in Cloudflare secrets/variables. Public source visibility is not a substitute for application authorization.

## Release and verification

- Last fully verified application-source/CI checkpoint: `7f9019a3d70afa5ec195a9156826cb9a41ecae64` (subsequent commits in this repository update documentation only).
- GitHub Actions migration checks passed: run [51511377256](https://github.com/xxxghostfacekidxxx-glitch/miss-chaos/actions/runs/51511377256).
- GitHub Actions quality gates passed: run [51511377240](https://github.com/xxxghostfacekidxxx-glitch/miss-chaos/actions/runs/51511377240).
- The standalone release at application commit `e097f3f435f6019732dcabeaa0c2a39ae25cf63c` passed the Cloudflare Workers Build pipeline: dependency audit, ESLint, 86 core tests, 6 Textract tests, TypeScript, Vite production build, and deployment.
- Deployed Worker version: `6189822e-82e0-428f-9434-26cbfd53c5e3`, serving 100% of traffic at the last verified production read-back.

The GitHub Actions runs validate the source checks. The Cloudflare release record validates the deployed release. Neither replaces real-device acceptance.

## Remaining acceptance gates

1. Sign in as the owner from a real browser/device and test chat continuity, conversation management, memory CRUD, Moon/Shadow Radar, OCR, private file upload/list/download/delete, image analysis, Code Studio, Crucible, and Visual Lab.
2. Verify anonymous and non-owner denial for the root page, static assets, API routes, and file routes.
3. Complete encrypted D1/R2 backup and restore verification.
4. Confirm no private data or secret values were committed while repository visibility is public.
5. Keep the Knightfall redirect and rollback source until the owner acceptance and restore checks are complete.

## Development

```sh
npm ci
npm run lint
npm run test:miss-chaos:core
npm run test:textract
npm run check
```

The Worker uses `wrangler.json`, `src/worker/index.ts`, the private D1/R2 bindings, and Workers AI. The Access team domain and audience are configuration identifiers, not secret values; owner identity remains in Cloudflare secrets. Do not enable `workers_dev`, preview URLs, or a public route.
