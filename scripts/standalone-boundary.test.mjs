import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const shell = read("../index.html");
const chatShell = read("../public/miss-chaos.html");
const client = read("../public/miss-chaos.js");
const formatter = read("../public/miss-chaos-chat-format.js");
const radar = read("../public/miss-chaos-radar.js");
const sanctum = read("../public/celestial-sanctum.html");
const moonology = read("../public/moonology.html");
const shadowWork = read("../public/shadow-work.html");

test("standalone shell has no multi-user administrator archive", () => {
  assert.doesNotMatch(shell + chatShell, /admin-chaos-archive|admin-chaos-search|Administrator access to all users/i);
  assert.doesNotMatch(client, /\/api\/admin\/chaos|adminViewing|isAdmin|adminCompanion|partnerCompanion/);
});

test("standalone client uses the owner-only same-origin API", () => {
  assert.match(client, /const API = location\.origin/);
  assert.match(client, /request\("\/api\/auth\/me"\)/);
  assert.doesNotMatch(client, /KnightfallIdentity|companion_mode|companionVariant|\/auth\.html/);
  assert.doesNotMatch(client, /https?:\/\/api\.ash-fall\.com/i);
});

test("standalone UI does not expose unfinished image or legacy Radar integrations", () => {
  assert.doesNotMatch(shell + chatShell, /chaos-reference-photo|chaos-chat-image-picker|chaos-radar-open|miss-chaos-radar\.js/);
  assert.doesNotMatch(client, /chaos-chat-image-picker|\/api\/chaos\/forge\/analyze/);
  assert.doesNotMatch(radar, /api\.ash-fall\.com|https?:\/\//i);
});

test("reply formatter only creates internal navigation for standalone pages", () => {
  assert.match(formatter, /const siteOrigin=location\.origin/);
  assert.match(formatter, /Open Miss Chaos/);
  assert.doesNotMatch(formatter, /api\.ash-fall\.com|Open Knightfall|ash-fall\.com/i);
});

test("Celestial Sanctum is a standalone hub with working study destinations", () => {
  assert.match(shell, /href="\/celestial-sanctum\.html"/);
  assert.match(sanctum, /href="\/moonology\.html"/);
  assert.match(sanctum, /href="\/shadow-work\.html"/);
  assert.doesNotMatch(sanctum, /Knightfall|Ash-Fall|api\.ash-fall\.com|auth\.html/i);
  assert.doesNotMatch(moonology + shadowWork, /\/auth\.html|api\.ash-fall\.com|KnightfallIdentity|Ash-Fall/i);
});

test("standalone chat starters do not advertise Knightfall-only services", () => {
  assert.doesNotMatch(client, /Knightfall|Chaosphere|Chaos Forge|Between the Flames|Bot Fleet|shared handoff task board/i);
});
