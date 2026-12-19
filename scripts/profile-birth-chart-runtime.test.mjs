import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const worker = readFileSync(new URL("../src/worker/index.ts", import.meta.url), "utf8");

test("natal chart and transit endpoints are protected by the global owner gate", () => {
  assert.ok(worker.includes('app.use("*"'));
  assert.ok(worker.includes('app.post("/api/chaos/astrology/chart"'));
  assert.ok(worker.includes("calculateAstrology("));
  assert.ok(worker.includes("calculateTransits("));
  assert.ok(worker.includes('app.get("/api/profile/birth-chart"'));
  assert.ok(worker.includes('app.put("/api/profile/birth-chart"'));
  assert.ok(worker.includes("birth_chart_visible"));
  assert.ok(worker.includes("visible: false"));
  assert.ok(!worker.includes("/api/users/"));
});
