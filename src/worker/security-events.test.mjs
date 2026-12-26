import test from "node:test";
import assert from "node:assert/strict";
import { normalizeSecurityEvent, digestSecurityEvent } from "./security-events.mjs";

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

test("security event digest is stable and chained to previous digest", async () => {
  const event = normalizeSecurityEvent({ eventType: "auth.success", path: "/api/auth/me", createdAt: "2026-12-25T12:00:00.000Z" });
  const first = await digestSecurityEvent(event, null);
  const chained = await digestSecurityEvent(event, "previous-digest");
  assert.match(first, /^[a-f0-9]{64}$/);
  assert.notEqual(first, chained);
});
