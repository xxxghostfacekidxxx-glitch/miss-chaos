import test from "node:test";
import assert from "node:assert/strict";
import { normalizeSecurityEvent, digestSecurityEvent, appendSecurityEvent, parseSecurityExportPagination } from "./security-events.mjs";

test("security event normalization strips query strings and sensitive detail keys", () => {
  const event = normalizeSecurityEvent({
    path: "/api/chaos/chat?token=do-not-store",
    method: "post",
    sourceIp: "2001:db8::1",
    userAgent: "test-agent",
    details: { status: 200, password: "never", message: "private", category: "owner-action" }
  });
  assert.equal(event.path, "/api/chaos/chat");
  assert.equal(event.method, "POST");
  assert.equal(event.sourceIp, "2001:db8::1");
  assert.deepEqual(JSON.parse(event.detailsJson), { status: 200, category: "owner-action" });
  assert.equal(JSON.stringify(event).includes("do-not-store"), false);
});

test("event digest is stable for an unchanged event and changes when event data changes", async () => {
  const event = normalizeSecurityEvent({ eventType: "auth.success", path: "/api/auth/me", createdAt: "2026-12-25T12:00:00.000Z" });
  const first = await digestSecurityEvent(event, null);
  const repeated = await digestSecurityEvent(event, null);
  const changed = await digestSecurityEvent({ ...event, outcome: "failure" }, null);
  assert.match(first, /^[a-f0-9]{64}$/);
  assert.equal(first, repeated);
  assert.notEqual(first, changed);
});

test("ledger appends a digest without reading or linking to prior events", async () => {
  const calls = [];
  const db = { prepare(sql) {
    return {
      bind(...values) { calls.push({ sql, values }); return { run: async () => ({ meta: { changes: 1 } }) }; }
    };
  } };
  const result = await appendSecurityEvent(db, { eventType: "http.request", path: "/api/health?private=value", method: "GET" });
  assert.match(result.digest, /^[a-f0-9]{64}$/);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].values[5], "/api/health");
  assert.equal(calls[0].values[10], null);
});

test("security export pagination accepts valid numeric cursors and bounded page sizes", () => {
  assert.deepEqual(parseSecurityExportPagination(undefined, undefined), { after: 0, limit: 1000 });
  assert.deepEqual(parseSecurityExportPagination("42", "250"), { after: 42, limit: 250 });
  assert.deepEqual(parseSecurityExportPagination("0", "1"), { after: 0, limit: 1 });
  assert.equal(parseSecurityExportPagination("-1", "10"), null);
  assert.equal(parseSecurityExportPagination("1.5", "10"), null);
  assert.equal(parseSecurityExportPagination("abc", "10"), null);
  assert.equal(parseSecurityExportPagination("1", "0"), null);
  assert.equal(parseSecurityExportPagination("1", "1001"), null);
  assert.equal(parseSecurityExportPagination("9007199254740992", "10"), null);
});
