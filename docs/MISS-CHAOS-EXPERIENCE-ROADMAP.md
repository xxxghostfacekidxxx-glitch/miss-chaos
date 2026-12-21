# Miss Chaos standalone experience roadmap

Updated: 2026-12-18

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
- Knightfall remains live as the separate primary platform; the standalone Miss Chaos application has not been deployed.

## Feature work

### Conversation and memory
- D1-backed conversation history and saved memory.
- Single-owner identity and no shared account model.
- Daily inference request cap and audit trail.
- Next: robust stream handling, conversation search, memory review, and export/restore.

### Documents and OCR
- Textract extraction, PDF.js, Tesseract.js, JSZip, and licensing workflow migrated.
- Next: publish and verify the complete self-hosted OCR runtime assets and test on Android.

### Coding and project tools
- Code Studio, Crucible, code review helpers, model experiments, and standalone coding scripts migrated.
- Next: complete dependency isolation, owner-only repository operations, sandbox execution, and explicit approval gates.

### Visual tools
- Visual Lab, local image helpers, image tracing, and supporting libraries migrated.
- Next: browser/device verification and secure file persistence.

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
