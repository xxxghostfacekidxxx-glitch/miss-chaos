import test from "node:test";
import assert from "node:assert/strict";
import { RESEARCH_FLEET, RESEARCH_FLEET_COUNT, researchCorpsByDivision } from "../research/research-fleet.mjs";
import { RESEARCH_CORPS_66, RESEARCH_CORPS_66_COUNT, researchCorps66ByDivision } from "../research/research-corps-66.mjs";

test("the separate deterministic research fleet contains 100 role records", () => {
  assert.equal(RESEARCH_FLEET_COUNT, 100);
  assert.equal(RESEARCH_FLEET.length, 100);
  assert.equal(new Set(RESEARCH_FLEET.map((x) => x.key)).size, 100);
  assert.equal(researchCorpsByDivision().length, 6);
});

test("the dedicated specialist corps remains six divisions of eleven", () => {
  assert.equal(RESEARCH_CORPS_66_COUNT, 66);
  assert.equal(RESEARCH_CORPS_66.length, 66);
  const groups = researchCorps66ByDivision();
  assert.equal(groups.length, 6);
  for (const group of groups) assert.equal(group.members.length, 11, group.divisionName);
  assert.equal(new Set(RESEARCH_CORPS_66.map((x) => x.name)).size, 66);
});
