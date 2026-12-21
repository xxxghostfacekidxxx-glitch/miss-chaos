import test from "node:test";
import assert from "node:assert/strict";
import { verifyOwnerAccess, requireOwner } from "./owner-access.mjs";

const encoder = new TextEncoder();
const toBase64Url = (bytes) => Buffer.from(bytes).toString("base64url");
const encodeJson = (value) => toBase64Url(encoder.encode(JSON.stringify(value)));

async function signedToken(pair, claims, kid = "test-key") {
  const header = encodeJson({ alg: "RS256", typ: "JWT", kid });
  const payload = encodeJson(claims);
  const data = encoder.encode(header + "." + payload);
  const signature = await crypto.subtle.sign({ name: "RSASSA-PKCS1-v1_5" }, pair.privateKey, data);
  return header + "." + payload + "." + toBase64Url(signature);
}

async function fixture() {
  const pair = await crypto.subtle.generateKey(
    { name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" },
    true,
    ["sign", "verify"],
  );
  const jwk = await crypto.subtle.exportKey("jwk", pair.publicKey);
  jwk.kid = "test-key";
  return { pair, jwk };
}

test("owner gate fails closed when Access is not configured", async () => {
  const request = new Request("https://miss-chaos.invalid/api/private");
  const result = await verifyOwnerAccess(request, {});
  assert.deepEqual(result, { ok: false, reason: "owner_access_not_configured" });
  const response = await requireOwner(request, {});
  assert.equal(response.status, 401);
  assert.equal(response.headers.get("cache-control"), "no-store");
});

test("owner gate rejects missing and malformed assertions without fetching keys", async () => {
  let calls = 0;
  const fetcher = async () => { calls++; throw new Error("must not fetch"); };
  const env = { ACCESS_TEAM_DOMAIN: "team.cloudflareaccess.com", ACCESS_AUD: "aud-123", OWNER_SUBJECT: "owner-123" };
  const missing = await verifyOwnerAccess(new Request("https://app.invalid"), env, { fetcher });
  const malformed = await verifyOwnerAccess(new Request("https://app.invalid", { headers: { "Cf-Access-Jwt-Assertion": "bad.token" } }), env, { fetcher });
  assert.equal(missing.reason, "missing_assertion");
  assert.equal(malformed.reason, "malformed_assertion");
  assert.equal(calls, 0);
});

test("owner gate validates signature, issuer, audience, subject and expiry", async () => {
  const { pair, jwk } = await fixture();
  const env = { ACCESS_TEAM_DOMAIN: "team.cloudflareaccess.com", ACCESS_AUD: "aud-123", OWNER_SUBJECT: "owner-123" };
  const now = 1_900_000_000_000;
  const fetcher = async (url) => {
    assert.equal(url, "https://team.cloudflareaccess.com/cdn-cgi/access/certs");
    return new Response(JSON.stringify({ keys: [jwk] }), { status: 200, headers: { "content-type": "application/json" } });
  };
  const claims = { iss: "https://team.cloudflareaccess.com", aud: ["aud-123"], sub: "owner-123", exp: now / 1000 + 60, iat: now / 1000 };
  const validToken = await signedToken(pair, claims);
  const valid = await verifyOwnerAccess(new Request("https://app.invalid", { headers: { "Cf-Access-Jwt-Assertion": validToken } }), env, { fetcher, now });
  assert.deepEqual(valid, { ok: true, subject: "owner-123" });

  const wrongOwner = await signedToken(pair, { ...claims, sub: "someone-else" });
  assert.equal((await verifyOwnerAccess(new Request("https://app.invalid", { headers: { "Cf-Access-Jwt-Assertion": wrongOwner } }), env, { fetcher, now })).reason, "owner_mismatch");

  const expired = await signedToken(pair, { ...claims, exp: now / 1000 - 1 });
  assert.equal((await verifyOwnerAccess(new Request("https://app.invalid", { headers: { "Cf-Access-Jwt-Assertion": expired } }), env, { fetcher, now })).reason, "expired_assertion");

  const wrongAudience = await signedToken(pair, { ...claims, aud: ["wrong"] });
  assert.equal((await verifyOwnerAccess(new Request("https://app.invalid", { headers: { "Cf-Access-Jwt-Assertion": wrongAudience } }), env, { fetcher, now })).reason, "audience_mismatch");
});

test("owner gate accepts only the configured email when subject binding is not set", async () => {
  const { pair, jwk } = await fixture();
  jwk.kid = "email-only-key";
  const env = { ACCESS_TEAM_DOMAIN: "team.cloudflareaccess.com", ACCESS_AUD: "aud-123", OWNER_EMAIL: "owner@example.com" };
  const now = 1_900_000_000_000;
  const fetcher = async () => new Response(JSON.stringify({ keys: [jwk] }), { status: 200 });
  const claims = { iss: "https://team.cloudflareaccess.com", aud: ["aud-123"], sub: "provider-subject", email: "owner@example.com", exp: Math.floor(now / 1000) + 300 };
  const accepted = await signedToken(pair, claims, "email-only-key");
  assert.equal((await verifyOwnerAccess(new Request("https://app.invalid", { headers: { "Cf-Access-Jwt-Assertion": accepted } }), env, { fetcher, now })).ok, true);
  const rejected = await signedToken(pair, { ...claims, email: "other@example.com" }, "email-only-key");
  assert.deepEqual(await verifyOwnerAccess(new Request("https://app.invalid", { headers: { "Cf-Access-Jwt-Assertion": rejected } }), env, { fetcher, now }), { ok: false, reason: "owner_email_mismatch" });
});

test("owner gate can require both the exact Access email and stable subject", async () => {
  const { pair, jwk } = await fixture();
  jwk.kid = "email-subject-key";
  const env = { ACCESS_TEAM_DOMAIN: "team.cloudflareaccess.com", ACCESS_AUD: "aud-123", OWNER_EMAIL: "owner@example.com", OWNER_SUBJECT: "provider-subject" };
  const now = 1_900_000_000_000;
  const fetcher = async () => new Response(JSON.stringify({ keys: [jwk] }), { status: 200 });
  const claims = { iss: "https://team.cloudflareaccess.com", aud: "aud-123", sub: "provider-subject", email: "OWNER@example.com", exp: Math.floor(now / 1000) + 300 };
  const accepted = await signedToken(pair, claims, "email-subject-key");
  assert.equal((await verifyOwnerAccess(new Request("https://app.invalid", { headers: { "Cf-Access-Jwt-Assertion": accepted } }), env, { fetcher, now })).ok, true);
  const wrongSubject = await signedToken(pair, { ...claims, sub: "other-subject" }, "email-subject-key");
  assert.deepEqual(await verifyOwnerAccess(new Request("https://app.invalid", { headers: { "Cf-Access-Jwt-Assertion": wrongSubject } }), env, { fetcher, now }), { ok: false, reason: "owner_mismatch" });
  const missingEmail = await signedToken(pair, { ...claims, email: undefined }, "email-subject-key");
  assert.deepEqual(await verifyOwnerAccess(new Request("https://app.invalid", { headers: { "Cf-Access-Jwt-Assertion": missingEmail } }), env, { fetcher, now }), { ok: false, reason: "owner_email_mismatch" });
});
