import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { RESEARCH_FLEET, RESEARCH_FLEET_COUNT, researchFleetByDivision } from "../research/research-fleet.mjs";
import { RESEARCH_CORPS_66, RESEARCH_CORPS_66_COUNT, researchCorps66ByDivision } from "../research/research-corps-66.mjs";

test("the separate deterministic research fleet contains 100 role records", () => {
  assert.equal(RESEARCH_FLEET_COUNT, 100);
  assert.equal(RESEARCH_FLEET.length, 100);
  assert.equal(new Set(RESEARCH_FLEET.map((x) => x.key)).size, 100);
  assert.equal(researchFleetByDivision().length, 6);
});

test("the dedicated specialist corps remains six divisions of eleven", () => {
  assert.equal(RESEARCH_CORPS_66_COUNT, 66);
  assert.equal(RESEARCH_CORPS_66.length, 66);
  const groups = researchCorps66ByDivision();
  assert.equal(groups.length, 6);
  for (const group of groups) assert.equal(group.members.length, 11, group.divisionName);
  assert.equal(new Set(RESEARCH_CORPS_66.map((x) => x.name)).size, 66);
});

test("research rosters are exposed only through the owner-gated Worker and standalone UI", () => {
  const worker = readFileSync(new URL("../src/worker/index.ts", import.meta.url), "utf8");
  const page = readFileSync(new URL("../public/research-corps.html", import.meta.url), "utf8");
  const ui = readFileSync(new URL("../public/research-corps.mjs", import.meta.url), "utf8");
  assert.ok(worker.includes('app.get("/api/research/rosters"'));
  assert.ok(worker.includes("RESEARCH_CORPS_66"));
  assert.ok(worker.includes("RESEARCH_FLEET"));
  assert.ok(page.includes('src="/research-corps.mjs"'));
  assert.ok(ui.includes('fetch("/api/research/rosters"'));
  assert.ok(!ui.includes("http://") && !ui.includes("https://"));
});
