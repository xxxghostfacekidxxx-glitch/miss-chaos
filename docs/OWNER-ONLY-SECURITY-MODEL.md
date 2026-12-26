# Miss Chaos owner-only security model

This document is the current access-control authority for the standalone Miss Chaos platform. It supersedes historical Knightfall role and Osiris/Isis workspace designs.

## Principals
- Exactly one human owner: Ronnie.
- Miss Chaos is the application agent, not a second human administrator.
- No public visitors, member accounts, staff accounts, partner accounts, Isis/Samantha account, or shared workspaces.

## Authentication and authorization
- Require owner authentication for every application page, API route, file, memory operation, and tool.
- Deny by default. An unauthenticated request receives no application data.
- Enforce authorization server-side on every request; hiding controls in the UI is not security.
- Use a strong owner identity provider with MFA/passkeys where supported. Store only identity subject identifiers and minimum session metadata.
- Use secure, HttpOnly, SameSite cookies, short-lived sessions, CSRF protection for state-changing browser requests, and session revocation.
- Do not hardcode owner email, passwords, tokens, or provider credentials in source.
- Do not treat a URL, query parameter, client-supplied role, or local-storage flag as proof of identity.

## Agent and tool permissions
- Miss Chaos may read only resources explicitly granted to her.
- Tools are registered through a capability allowlist with per-tool scopes, input validation, rate limits, audit records, and clear side-effect labels.
- Read-only tools are preferred. Writes, external messages, purchases, destructive actions, credential changes, and deployments require owner confirmation.
- Generated code runs in an isolated environment with bounded CPU, memory, filesystem, and network access.
- Miss Chaos cannot grant herself capabilities, change the owner identity, read secret values, disable audit logging, or deploy arbitrary code.
- Every action records the owner session, tool, requested operation, timestamp, outcome, and relevant resource identifier. Never log secret values or full private content unnecessarily.

## Security Center and event ledger
- The owner-only Security Center reads only Miss Chaos's own D1 security ledger; it does not connect to Knightfall's database or Eye of Horus records.
- The ledger records authenticated API request metadata: timestamp, method, path without query string, outcome, Cloudflare request ID, source IP, user-agent, and approximate IP-derived country hint.
- Do not collect browser GPS, hidden geolocation, device fingerprints, cookies, passwords, bearer tokens, request bodies, or private conversation text for security telemetry.
- Security events are append-only at the database layer and each event receives a SHA-256 integrity digest. The dashboard verifies the recent event digests and reports a stale heartbeat when successful writes stop. Digests help detect accidental or partial alteration; they are not a substitute for independent backups or Cloudflare platform logs.
- Logging failures must not expose private data or silently report healthy status. Owner approval remains required for destructive repairs, credential changes, permission changes, and deployments.

- The owner-only Security Center checks D1 with a read-only probe and private R2 with a metadata-only listing; it does not return file names or contents. It also shows recent authentication denials and API failures over a rolling 15-minute window. A scheduled Worker heartbeat runs every 15 minutes; the dashboard marks the ledger as having no recent activity if no successful write has occurred within 45 minutes. It raises warning signals at five authentication denials or ten API failures in 15 minutes, and a critical signal if a recent event digest fails verification. Failed owner-token validation is recorded as an authentication-denial event when the private D1 ledger is available; Cloudflare Access denials at the edge occur before the Worker and must be reviewed through Cloudflare's own security/event logs.
- The owner can export the security ledger from the Security Center as a paginated JSON archive. Export is owner-authenticated, excludes conversation bodies and request query strings, and does not mutate or delete ledger rows. Keep exported archives in encrypted owner-controlled storage; they contain network metadata such as source IP and user-agent.
- Telemetry write failures are reported to Cloudflare Worker observability with only the event category, request ID, and error class; exception messages, request bodies, and credentials are not logged.

## Data boundaries
- Separate owner memory, project files, uploaded documents, research corpus, and model checkpoints by explicit data class.
- Private archives and personal conversations are not training data by default.
- Research imports retain source URL, license, retrieval date, and review status.
- Backups are encrypted and restore-tested. Migration is copy-verify-cutover, never delete-first.
- Keep production credentials in Cloudflare secrets or an approved secret manager, never Git.

## Release requirements
1. Owner-only authentication tests pass for pages and APIs.
2. Negative tests confirm anonymous and non-owner requests are denied.
3. Tool permission and audit tests pass.
4. No secret or private data is present in Git history or build artifacts.
5. Build, unit, integration, and security checks pass.
6. Owner approves the production deployment and rollback plan.