# Miss Chaos private workspace

Updated: 2026-12-18

The standalone platform has one human owner and one AI companion: Miss Chaos. There are no public accounts, members, staff roles, partner workspaces, or shared user spaces.

## Data boundaries

- Conversation history and saved memories live in the private miss-chaos-private D1 database.
- Moonology and Shadow Work journals use separate owner-only tables in the same D1 database.
- Uploaded files belong in the private miss-chaos-private R2 bucket.
- No owner conversation, memory, journal, file, or private archive is copied into Git.
- The original Knightfall database, KV namespace, and R2 buckets remain preserved as rollback sources.

## Access boundary

Every page, asset, API route, file operation, and tool call passes the Cloudflare Access owner JWT gate. The gate checks signature, issuer, audience, expiry, and the one configured owner subject. Missing configuration or invalid identity fails closed.

## Current state

The standalone D1 schema and owner-only API routes are implemented and tested. The Worker is not deployed. The Access application, owner subject, and new private hostname must be configured before production launch.
