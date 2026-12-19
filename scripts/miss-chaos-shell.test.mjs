import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");

test("standalone entrypoint uses Miss Chaos assets and no Knightfall shell", () => {
  const html = read("index.html");
  assert.match(html, /<title>Miss Chaos \| Independent AI<\/title>/);
  assert.match(html, /miss-chaos\.js/);
  assert.match(html, /miss-chaos\.css/);
  assert.match(html, /chaos-textract\.html/);
  assert.match(html, /chaos-code-studio\.html/);
  assert.doesNotMatch(html, /Knightfall|Ash-Fall|Samantha|devil-tools\.html|nav\.js|theme\.css/);
});

test("Worker authorizes before serving static assets", () => {
  const worker = read("src/worker/index.ts");
  const config = JSON.parse(read("wrangler.json"));
  assert.match(worker, /requireOwner\(context\.req\.raw, context\.env\)/);
  assert.match(worker, /app\.use\("\*"/);
  assert.match(worker, /context\.env\.ASSETS\.fetch/);
  assert.equal(config.assets.binding, "ASSETS");
  assert.equal(config.assets.run_worker_first, true);
});

test("Moonology and Shadow Work use the owner-only same-origin journal API", () => {
  const journal = read("public/date-journal.mjs");
  const worker = read("src/worker/index.ts");
  const wrangler = JSON.parse(read("wrangler.json"));
  assert.match(journal, /fetch\(location\.origin \+ '\/api\/'/);
  assert.doesNotMatch(journal, /api\.ash-fall\.com|Ash-Fall/);
  assert.match(worker, /mountJournalRoutes\("moon", "moon_journal"\)/);
  assert.match(worker, /mountJournalRoutes\("shadow", "shadow_journal"\)/);
  assert.ok(wrangler.d1_databases[0].migrations_dir === "migrations");
  assert.match(read("migrations/0002_owner_journals.sql"), /CREATE TABLE IF NOT EXISTS moon_journal/);
  assert.match(read("migrations/0002_owner_journals.sql"), /CREATE TABLE IF NOT EXISTS shadow_journal/);
});
