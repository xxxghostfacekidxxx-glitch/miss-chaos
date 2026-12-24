# Miss Chaos standalone experience roadmap

Updated: 2026-12-23

## Product boundary

Miss Chaos is an independent, owner-only AI platform. One human owner uses the platform with Miss Chaos. No public members, staff accounts, partner workspaces, or shared social features are part of the product.

## Completed migration foundations

- New GitHub repository and independent application entrypoint.
- Owner-only Cloudflare Access JWT verification with fail-closed behavior.
- Worker-first static asset routing so private assets cannot bypass authentication.
- Private D1 schema for conversations, messages, memories, journals, owner settings, and audit events.
- Owner conversation, message-history, memory, and journal APIs.
- Migration of the owner's 10 conversations, 50 messages, and two saved memories.
- Migration of Moonology and Shadow Work source modules; no old owner journal entries existed.
- Private R2 bucket created for future owner uploads.
- Knightfall remains live as the separate primary platform. The standalone Miss Chaos Worker is deployed behind its dedicated owner-only Access application; current-main source changes still require green CI and browser acceptance before release.

## Feature work

### Conversation and memory
- D1-backed conversation history and saved memory.
- Single-owner identity and no shared account model.
- Daily inference request cap and audit trail.
- Latest source fix restores the last 12 bounded conversation turns to model context and makes conversation search include message bodies; both require current-main CI and deployment before they are live.
- Next: robust streaming, memory review, and encrypted export/restore.

### Documents and OCR
- Textract extraction, PDF.js, Tesseract.js, JSZip, vendor assets, provenance, and licensing workflow migrated into the standalone application.
- Next: complete real Android/browser OCR acceptance and verify upload handling.

### Coding and project tools
- Code Studio, Crucible, code review helpers, model experiments, and standalone coding scripts are present in the standalone source.
- Next: complete dependency isolation, owner-only repository operations, safe isolated execution, and explicit approval gates; verify each tool in an authenticated browser session.

### Visual tools
- Visual Lab, local image helpers, image tracing, and supporting libraries are present in the standalone source.
- Next: browser/device verification and an owner-gated R2 file API for persistent file storage.

### Moonology and reflection
- Moon phase, astrology-inspired chart, Moon Journal, and Shadow Work modules migrated.
- Journal APIs are owner-only and versioned.
- Owner-only natal chart and transit routes are now implemented. The owner can explicitly save a calculated chart to private D1 settings; no public profile or member comparison exists. Next: add encrypted export/restore and browser acceptance.

### Research and knowledge
- The dedicated 66-role corps and separate 100-role deterministic fleet are now structured as independent static rosters. Research-fleet plans, source licensing rules, and reviewed-knowledge workflow are preserved.
- Next: isolate the useful research collector from Knightfall-specific dependencies, retain source provenance, and require human review before any learning import.

### External tools
- Next: add a capability registry, per-tool scopes, audit events, budget controls, and owner confirmation for side effects. Do not connect every available service indiscriminately.

## Launch requirements

- Confirm the owner identity and Cloudflare Access application.
- Verify anonymous and non-owner requests are denied for every route and asset.
- Complete OCR vendor build and regression tests.
- Complete backend and browser integration tests.
- Confirm D1/R2 backup and restore.
- Deploy only after explicit owner approval.


## Standalone extraction cleanup — 2026-12-21

- Removed the multi-user administrator conversation archive and all client-side admin/partner role branches. The standalone client now accepts only the owner identity returned by its owner-gated API.
- Removed the legacy Knightfall identity fallback, companion-mode query parameter, and direct references to the Knightfall API from the active chat and reply-formatting paths.
- Renamed the locally bundled astrology/time-zone globals to the Miss Chaos namespace so the standalone client no longer depends on Knightfall global names.
- Paused the old Radar integration because it called the Knightfall API directly. Moonology and Shadow Work remain separate workspace pages; Radar can return only after same-origin owner-gated endpoints are implemented.
- Removed the incomplete image-upload controls from the standalone shell because the current Worker intentionally rejects image analysis until a private vision endpoint is implemented. Text chat remains available.
- Added automated boundary tests and a quality-gates workflow for lint, core tests, Textract tests, TypeScript/Vite build, and a non-publishing Wrangler dry run.
- These changes do not deploy Miss Chaos or change Knightfall production. Cloudflare Access setup and owner-only release acceptance remain mandatory.


## Live release checkpoint — 2026-12-23

- The standalone Worker is deployed at `miss-chaos.ash-fall.com` behind the single-owner Access application. Current `main` commit `3ceb5fa23ca76f86f38eff071ea3ba6ef8aac9b1` passed the Cloudflare release pipeline and is deployed as latest Worker version recorded in `docs/MIGRATION-STATUS.md` at 100%.
- D1 counts were rechecked: 10 conversations, 50 messages, 2 memories; both journal tables are empty. The private R2 bucket exists and contains zero objects.
- GitHub Actions still fails before runner allocation (`runner_id: 0`, no steps/logs), so its status is not green. Separately, Cloudflare Workers Builds ran the full configured release checks for the exact current `main` commit: 78 core tests, 6 Textract tests, ESLint, TypeScript, Vite and deployment all passed. Do not conflate the GitHub Actions runner issue with a code-test failure.
- Image analysis and Radar remain intentionally disabled until private same-origin endpoints and regression tests exist. Persistent R2 file upload is not yet implemented.
- The Knightfall redirect and owner-only legacy Access paths remain in place as a rollback/integration boundary. Knightfall production remains untouched.
- Owner browser login, negative anonymous/non-owner checks, end-to-end feature acceptance, and backup/restore verification remain outstanding. Image analysis, Radar and persistent R2 file APIs remain unfinished.


## Private file and image feature wave — 2026-12-23

- Added owner-only persistent file upload/list/download/delete through private R2, with D1 metadata, SHA-256, safe filenames, strict MIME allowlisting, a 10 MB per-file limit, and a 100-file workspace limit.
- The main workspace now includes a private file manager. Uploaded images can be analyzed through the verified Cloudflare Workers AI Moondream model (JPEG/PNG/WebP/GIF up to 4 MB, 20 analyses per rolling 24 hours); results are staged in the composer for owner review.
- D1 schema version 3 is applied. The new owner file table and private R2 bucket currently contain zero user files; no legacy device-only Scribe files were copied.
- Release status remains pending the exact current-main Cloudflare build and deployed-version read-back, followed by owner browser acceptance. Workers AI usage beyond included account allowance may be billable.
- Radar's old arcade mode is still paused because its catalog depends on Knightfall game data. Moonology and Shadow Work remain independent. Streaming still falls back to non-stream replies.


## Release verification — 2026-12-24 UTC

The complete standalone source at commit e097f3f435f6019732dcabeaa0c2a39ae25cf63c passed the Cloudflare release pipeline and is deployed at 100% as Worker version 6189822e-82e0-428f-9434-26cbfd53c5e3. Verification: 86 core tests passed, 6 Textract tests passed, zero test failures, ESLint, TypeScript, Vite production build, and Wrangler deploy.

- Private R2 file management and bounded owner-only image analysis are deployed.
- Moon and Shadow Radar are restored through same-origin owner-gated endpoints. The Knightfall arcade catalog mode remains disabled.
- D1 still contains the migrated 10 conversations, 50 messages and 2 memories; owner_files currently contains zero records.
- Owner browser acceptance, separate anonymous/non-owner denial checks, and D1/R2 backup/restore remain outstanding. Streaming still uses the controlled non-stream fallback.
