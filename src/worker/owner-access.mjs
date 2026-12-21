const encoder = new TextEncoder();
const keyCache = new Map();

function decodeBase64Url(value) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - normalized.length % 4) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

function decodeJsonSegment(segment) {
  return JSON.parse(new TextDecoder().decode(decodeBase64Url(segment)));
}

function normalizedIssuer(domain) {
  const clean = String(domain || "").trim().replace(/^https?:\/\//i, "").replace(/\/$/, "");
  return clean ? "https://" + clean : "";
}

async function signingKey(teamDomain, kid, fetcher, now) {
  const cacheKey = teamDomain + ":" + kid;
  const cached = keyCache.get(cacheKey);
  if (cached && cached.expiresAt > now) return cached.key;

  const response = await fetcher("https://" + teamDomain + "/cdn-cgi/access/certs", {
    headers: { accept: "application/json" },
    redirect: "error",
  });
  if (!response.ok) throw new Error("Access signing keys unavailable");
  const document = await response.json();
  const jwk = Array.isArray(document.keys) ? document.keys.find((item) => item.kid === kid && item.kty === "RSA") : null;
  if (!jwk) throw new Error("Access signing key not found");

  const key = await crypto.subtle.importKey(
    "jwk",
    jwk,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["verify"],
  );
  keyCache.set(cacheKey, { key, expiresAt: now + 5 * 60 * 1000 });
  return key;
}

export async function verifyOwnerAccess(request, env = {}, options = {}) {
  const fetcher = options.fetcher || fetch;
  const now = Number.isFinite(options.now) ? options.now : Date.now();
  const teamDomain = String(env.ACCESS_TEAM_DOMAIN || "").trim().replace(/^https?:\/\//i, "").replace(/\/$/, "");
  const audience = String(env.ACCESS_AUD || "").trim();
  const ownerSubject = String(env.OWNER_SUBJECT || "").trim();
  const ownerEmail = String(env.OWNER_EMAIL || "").trim().toLowerCase();

  if (!teamDomain || !audience || (!ownerSubject && !ownerEmail)) {
    return { ok: false, reason: "owner_access_not_configured" };
  }

  const token = request.headers.get("Cf-Access-Jwt-Assertion")
    || (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token || token.length > 16384) return { ok: false, reason: "missing_assertion" };

  const parts = token.split(".");
  if (parts.length !== 3) return { ok: false, reason: "malformed_assertion" };

  try {
    const header = decodeJsonSegment(parts[0]);
    const claims = decodeJsonSegment(parts[1]);
    if (header.alg !== "RS256" || typeof header.kid !== "string") return { ok: false, reason: "unsupported_signature" };
    if (claims.iss !== normalizedIssuer(teamDomain)) return { ok: false, reason: "issuer_mismatch" };
    const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
    if (!audiences.includes(audience)) return { ok: false, reason: "audience_mismatch" };
    if (ownerSubject && claims.sub !== ownerSubject) return { ok: false, reason: "owner_mismatch" };
    if (ownerEmail && String(claims.email || "").trim().toLowerCase() !== ownerEmail) return { ok: false, reason: "owner_email_mismatch" };
    if (!Number.isFinite(claims.exp) || claims.exp <= Math.floor(now / 1000)) return { ok: false, reason: "expired_assertion" };
    if (Number.isFinite(claims.nbf) && claims.nbf > Math.floor(now / 1000) + 30) return { ok: false, reason: "not_yet_valid" };

    const key = await signingKey(teamDomain, header.kid, fetcher, now);
    const valid = await crypto.subtle.verify(
      { name: "RSASSA-PKCS1-v1_5" },
      key,
      decodeBase64Url(parts[2]),
      encoder.encode(parts[0] + "." + parts[1]),
    );
    return valid ? { ok: true, subject: claims.sub } : { ok: false, reason: "invalid_signature" };
  } catch {
    return { ok: false, reason: "invalid_assertion" };
  }
}

export async function requireOwner(request, env, options) {
  const result = await verifyOwnerAccess(request, env, options);
  if (result.ok) return null;
  return new Response(JSON.stringify({ error: "Owner authentication required" }), {
    status: 401,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "www-authenticate": "Bearer",
      "x-content-type-options": "nosniff",
    },
  });
}
