import test from "node:test";
import assert from "node:assert/strict";
import { detectChaosToolIntent, executeChaosTool, listChaosTools } from "./chaos-tool-runtime.mjs";

test("catalog exposes only bounded read-only tools", () => {
  const tools = listChaosTools();
  assert.ok(tools.length >= 6);
  assert.ok(tools.every(tool => tool.access === "owner" && tool.mutates === false));
  assert.equal(new Set(tools.map(tool => tool.name)).size, tools.length);
});

test("calculator executes deterministic arithmetic without eval", async () => {
  const result = await executeChaosTool("utility.calculate", { expression: "(12 + 8) * 3" });
  assert.equal(result.ok, true);
  assert.equal(result.result.result, 60);
});

test("unknown tools and invalid input are rejected", async () => {
  assert.equal((await executeChaosTool("system.shell", {})).ok, false);
  assert.equal((await executeChaosTool("utility.calculate", null)).ok, false);
  assert.equal((await executeChaosTool("utility.calculate", { expression: "process.exit()" })).ok, false);
});

test("unit conversion and word count are available", async () => {
  const conversion = await executeChaosTool("utility.convert", { value: 12, from: "in", to: "cm" });
  assert.equal(conversion.ok, true);
  assert.equal(conversion.result.result, 30.48);
  const count = await executeChaosTool("utility.word_count", { text: "one two\nthree" });
  assert.equal(count.result.words, 3);
  assert.equal(count.result.lines, 2);
});

test("automatic intent routes only clear requests", async () => {
  const result = await detectChaosToolIntent("calculate 7 * (8 + 2)");
  assert.equal(result.ok, true);
  assert.equal(result.result.result, 70);
  assert.equal(await detectChaosToolIntent("hello there"), null);
});

test("site help resolves an existing Creator Foundry workspace", async () => {
  const result = await executeChaosTool("site.help", { topic: "How do I use Visual Lab?" });
  assert.equal(result.ok, true);
  assert.equal(result.result.lesson.name, "Visual Lab");
  assert.equal(result.result.lesson.url, "/chaos-visual-lab.html");
});
