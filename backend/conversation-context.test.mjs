import test from "node:test";
import assert from "node:assert/strict";
import { buildConversationListQuery, normalizeConversationHistory } from "./conversation-context.mjs";

test("conversation search matches both titles and message bodies without exposing message text", () => {
  const result = buildConversationListQuery({ query: "  dragon plans  " });
  assert.match(result.sql, /title LIKE \?/);
  assert.match(result.sql, /messages\.content LIKE \?/);
  assert.deepEqual(result.params, ["%dragon plans%", "%dragon plans%"]);
  assert.match(result.sql, /ORDER BY updated_at DESC LIMIT 100$/);
});

test("conversation search keeps deleted and active lists separate", () => {
  const active = buildConversationListQuery();
  const deleted = buildConversationListQuery({ deleted: true, query: "" });
  assert.match(active.sql, /deleted_at IS NULL/);
  assert.match(deleted.sql, /deleted_at IS NOT NULL/);
  assert.deepEqual(active.params, []);
  assert.deepEqual(deleted.params, []);
});

test("conversation search bounds and parameterizes user input", () => {
  const term = "x".repeat(120);
  const result = buildConversationListQuery({ query: term });
  assert.equal(result.params[0], "%" + "x".repeat(80) + "%");
  assert.equal(result.params[1], result.params[0]);
  assert.doesNotMatch(result.sql, /x{10}/);
});

test("conversation history restores chronological user and assistant turns", () => {
  const history = normalizeConversationHistory([
    { role: "assistant", content: "second reply" },
    { role: "user", content: "second question" },
    { role: "system", content: "untrusted system row" },
    { role: "user", content: "first question" },
  ]);
  assert.deepEqual(history, [
    { role: "user", content: "first question" },
    { role: "user", content: "second question" },
    { role: "assistant", content: "second reply" },
  ]);
});

test("conversation history limits count and content size", () => {
  const history = normalizeConversationHistory([
    { role: "assistant", content: "latest" },
    { role: "user", content: "x".repeat(20) },
    { role: "user", content: "older" },
  ], { limit: 2, maxChars: 8 });
  assert.deepEqual(history, [
    { role: "user", content: "xxxxxxxx" },
    { role: "assistant", content: "latest" },
  ]);
});

test("conversation history rejects malformed rows and unsupported roles", () => {
  assert.deepEqual(normalizeConversationHistory([
    null,
    { role: "tool", content: "ignore" },
    { role: "user", content: 42 },
    { role: "assistant", content: "   " },
  ]), []);
});
