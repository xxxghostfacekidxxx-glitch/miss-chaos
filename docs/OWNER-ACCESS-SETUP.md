# Owner Access deployment setup

The Worker now fails closed: it verifies a Cloudflare Access JWT before serving any static asset or API route. If the required configuration is absent, every application request is denied.

## Cloudflare Access application

The dedicated self-hosted Access application has been created for `miss-chaos.ash-fall.com`. It is configured to use the existing Cloudflare One-time PIN identity provider, a 12-hour session, and one allow policy for the connected Cloudflare account email. No wildcard, everyone, or domain-wide allow rule is present. The Worker domain is attached and routed to the standalone Worker. Its Cloudflare Advanced certificate is still processing DNS validation; keep the application behind the one-owner Access policy.

Before deploying the application:

1. Verify the existing Cloudflare Zero Trust self-hosted application for `miss-chaos.ash-fall.com`.
2. Add exactly one allow policy for the owner's identity. Do not add broad email-domain, everyone, or public policies.
3. Require MFA or a passkey using the identity provider's strongest supported method.
4. Keep the application hostname separate from the old ash-fall.com/Knightfall host.
5. Confirm Access protects all paths, not only the API.

## Worker variables

Set these as Worker environment variables in Cloudflare. Do not commit values to Git.

- ACCESS_TEAM_DOMAIN: the Cloudflare Access team hostname, without a scheme or path.
- ACCESS_AUD: the Access application's audience tag.
- OWNER_EMAIL: the exact email address of the one permitted owner identity, lowercased. The Worker compares this with the email claim in the signed Access JWT.\n- OWNER_SUBJECT: optional additional stable subject identifier. If configured, both email and subject must match.

The code validates the JWT signature against Cloudflare Access's published signing keys, exact issuer, audience, expiry, and subject. A valid token for any other subject is rejected. Missing configuration, missing tokens, malformed tokens, invalid signatures, and expired assertions all fail closed.

## Before production

- Verify an anonymous request receives 401 for the root page, JavaScript, images, and every API route.
- Verify the owner can load the application and call the health endpoint after authenticating through Access.
- Verify a second test identity receives 401.
- Verify a forged or expired JWT receives 401.
- Verify browser cache and CDN rules do not serve authenticated pages to anonymous requests.
- Keep the application undeployed until these checks pass.
