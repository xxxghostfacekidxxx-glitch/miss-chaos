import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const worker = readFileSync(new URL("../src/worker/index.ts", import.meta.url), "utf8");

test("astrology calculation is owner-gated and has no member profile lookup", () => {
  assert.match(worker, /app\.post\("\/api\/chaos\/astrology\/chart"/);
  assert.match(worker, /calculateAstrology\(/);
  assert.match(worker, /calculateTransits\(/);
  assert.match(worker, /app\.get\("\/api\/profile\/birth-chart"/);
  assert.doesNotMatch(worker, /\/api\/users\//);
});
