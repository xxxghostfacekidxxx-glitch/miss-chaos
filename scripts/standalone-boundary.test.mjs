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
const codeStudio = read("../src/client/chaos-code-studio.js");
const codeStudioHtml = read("../chaos-code-studio.html");
const guide = read("../public/miss-chaos-guide.html");
const fieldKit = read("../public/miss-chaos-field-kit.mjs");
const cosmicInsights = read("../public/cosmic-insights.js");
const crucibleCore = read("../public/chaos-crucible-core.mjs");
const crucibleProgress = read("../public/chaos-crucible-progress.mjs");
const crucibleShelf = read("../public/chaos-crucible-shelf.mjs");
const modelLab = read("../public/miss-chaos-model-lab.html");
const modelLabScript = read("../public/miss-chaos-model-lab.mjs");
const transcriberPage = read("../public/chaos-transcriber.html");
const transcriberWorker = read("../public/chaos-transcriber-worker.mjs");
const realm = read("../public/miss-chaos-realm.html");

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

test("standalone UI exposes private file and same-origin Moon/Shadow Radar workflows", () => {
  assert.match(chatShell, /id="owner-file-upload"/);
  assert.match(client, /\/api\/chaos\/files/);
  assert.match(chatShell, /id="chaos-radar-open"/);
  assert.match(chatShell, /src="\/miss-chaos-radar\.js"/);
  assert.match(radar, /\/api\/chaos\/radar\?kind=/);
  assert.match(chatShell, /data-radar-mode="moon"/);
  assert.match(chatShell, /data-radar-mode="shadow"/);
  assert.doesNotMatch(radar, /api\.ash-fall\.com|https?:\/\//i);
  assert.doesNotMatch(client, /chaos-chat-image-picker|\/api\/chaos\/forge\/analyze/);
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

test("Code Studio performs code work locally and never calls Knightfall APIs", () => {
  assert.match(codeStudio, /const API=location\.origin/);
  assert.match(codeStudio, /import\("typescript"\)/);
  assert.match(codeStudioHtml, /src="\/src\/client\/chaos-code-studio\.js"/);
  assert.doesNotMatch(codeStudio, /https:\/\/api\.ash-fall\.com|api\.ash-fall\.com/i);
  assert.match(guide, /Miss Chaos practice workshop/);
  assert.doesNotMatch(guide, /KNIGHTFALL|devil-tools\.html|chaos-forge\.html/i);
});

test("cosmic renderer and field tools use only standalone Miss Chaos identifiers", () => {
  assert.match(cosmicInsights, /window\.MissChaosCosmic/);
  assert.match(cosmicInsights, /window\.MissChaosCosmicLexicon/);
  assert.doesNotMatch(cosmicInsights, /window\.KnightfallCosmic/);
  assert.doesNotMatch(fieldKit, /Knightfall|samantha-chaos|Between the Flames|partner|companion=/i);
  assert.doesNotMatch(crucibleCore, /Knightfall|chaos-forge\.html|chaos-cartridge\.html|memo-pad\.html/i);
  assert.doesNotMatch(crucibleProgress + crucibleShelf, /Knightfall|knightfall|kf:/i);
});

test("the offline model lab and audio transcriber are inside the private standalone realm", () => {
  assert.match(realm, /href="\/miss-chaos-model-lab\.html"[\s\S]*?<strong>Independent Model Lab<\/strong>/);
  assert.match(realm, /href="\/chaos-transcriber\.html"[\s\S]*?<strong>Transcriber<\/strong>/);
  assert.match(modelLabScript, /credentials:"include"/);
  assert.match(modelLabScript, /\/assets\/miss-chaos\/native-model-v1\.json/);
  assert.match(modelLabScript, /\/assets\/miss-chaos\/native-model-v3\.json/);
  assert.doesNotMatch(modelLabScript, /assets\/knightfall/i);
  assert.match(transcriberPage, /Private, local audio transcription/);
  assert.match(transcriberWorker, /https:\/\/cdn\.jsdelivr\.net/);
  assert.doesNotMatch(modelLab + modelLabScript + transcriberPage, /Knightfall|ash-fall\.com|\/nav\.js/i);
});
