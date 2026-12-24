import test from "node:test";
import assert from "node:assert/strict";
import { moonBrief, shadowBrief } from "./radar.mjs";

test("Moon Radar returns a calculated phase, bounded illumination, and next quarter", () => {
  const result = moonBrief(new Date("2026-12-23T12:00:00.000Z"));
  assert.equal(result.kind, "moon");
  assert.ok(["New Moon", "Waxing Crescent", "First Quarter", "Waxing Gibbous", "Full Moon", "Waning Gibbous", "Last Quarter", "Waning Crescent"].includes(result.phase));
  assert.ok(result.illumination >= 0 && result.illumination <= 100);
  assert.ok(Number.isFinite(Date.parse(result.next_at)));
  assert.equal(result.url, "/moonology.html");
  assert.ok(result.prompt.length > 10);
});

test("Shadow Radar returns a selected topic and safe journal route", () => {
  const result = shadowBrief("boundaries", new Date("2026-12-23T12:00:00.000Z"));
  assert.equal(result.kind, "shadow");
  assert.equal(result.id, "boundaries");
  assert.equal(result.url, "/shadow-work.html");
  assert.equal(result.journal_url, "/shadow-work.html#journal");
  assert.ok(result.question.length > 10);
});

test("Shadow Radar rotates a deterministic daily prompt for unknown topics", () => {
  const now = new Date("2026-12-23T12:00:00.000Z");
  assert.deepEqual(shadowBrief("", now), shadowBrief("unknown-topic", now));
});
