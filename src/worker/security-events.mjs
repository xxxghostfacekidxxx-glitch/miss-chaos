const MAX_PATH = 240;
const MAX_AGENT = 320;
const MAX_DETAILS = 1200;

const hex = (buffer) => Array.from(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, "0")).join("");

export function parseSecurityExportPagination(afterRaw = "0", limitRaw = "1000") {
  if (!/^\\d+$/.test(afterRaw) || !/^\\d+$/.test(limitRaw)) return null;
  const after = Number(afterRaw);
  const limit = Number(limitRaw);
  if (!Number.isSafeInteger(after) || after < 0 || !Number.isSafeInteger(limit) || limit < 1 || limit > 1000) return null;
  return { after, limit };
}

export function normalizeSecurityEvent(input = {}) {
  const method = String(input.method || "GET").toUpperCase().slice(0, 12);
  const rawPath = String(input.path || "/").split("?")[0].slice(0, MAX_PATH);
  const path = rawPath.startsWith("/") ? rawPath : "/";
  const outcome = ["success", "failure", "denied", "warning", "info"].includes(input.outcome) ? input.outcome : "info";
  const eventType = /^[a-z0-9._-]{1,64}$/i.test(String(input.eventType || "")) ? String(input.eventType) : "request";
  const details = input.details && typeof input.details === "object" ? input.details : {};
  const safeDetails = {};
  for (const [key, value] of Object.entries(details).slice(0, 12)) {
    if (!/^[a-z0-9_-]{1,32}$/i.test(key) || /token|secret|password|cookie|content|message|email|location|latitude|longitude/i.test(key)) continue;
    if (typeof value === "string") safeDetails[key] = value.slice(0, 120);
    else if (typeof value === "number" || typeof value === "boolean" || value === null) safeDetails[key] = value;
  }
  let detailsJson = JSON.stringify(safeDetails);
  if (detailsJson.length > MAX_DETAILS) detailsJson = "{}";
  return {
    eventType,
    outcome,
    actorSubject: String(input.actorSubject || "owner").slice(0, 160),
    requestId: String(input.requestId || "").slice(0, 100) || null,
    method,
    path,
    sourceIp: String(input.sourceIp || "").slice(0, 64) || null,
    userAgent: String(input.userAgent || "").slice(0, MAX_AGENT) || null,
    countryHint: /^[A-Z]{2}$/.test(String(input.countryHint || "")) ? String(input.countryHint) : null,
    detailsJson,
    createdAt: input.createdAt || new Date().toISOString()
  };
}

export async function digestSecurityEvent(event, previousDigest = null) {
  const canonical = JSON.stringify({
    eventType: event.eventType, outcome: event.outcome, actorSubject: event.actorSubject,
    requestId: event.requestId, method: event.method, path: event.path,
    sourceIp: event.sourceIp, userAgent: event.userAgent, countryHint: event.countryHint,
    detailsJson: event.detailsJson, previousDigest, createdAt: event.createdAt
  });
  return hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(canonical)));
}

export async function appendSecurityEvent(db, input) {
  const event = normalizeSecurityEvent(input);
  const previousDigest = null;
  const digest = await digestSecurityEvent(event, null);
  await db.prepare(
    "INSERT INTO security_events(event_type,outcome,actor_subject,request_id,method,path,source_ip,user_agent,country_hint,details_json,previous_digest,digest,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)"
  ).bind(event.eventType,event.outcome,event.actorSubject,event.requestId,event.method,event.path,event.sourceIp,event.userAgent,event.countryHint,event.detailsJson,previousDigest,digest,event.createdAt).run();
  return { digest, createdAt: event.createdAt };
}

export function securityRequestMetadata(request, actorSubject = "owner") {
  const url = new URL(request.url);
  return {
    eventType: "http.request",
    outcome: "success",
    actorSubject,
    requestId: request.headers.get("cf-ray") || request.headers.get("x-request-id"),
    method: request.method,
    path: url.pathname,
    sourceIp: request.headers.get("cf-connecting-ip"),
    userAgent: request.headers.get("user-agent"),
    countryHint: request.headers.get("cf-ipcountry")
  };
}
