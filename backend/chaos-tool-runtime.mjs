import { publicChaosHandlers } from "./chaos-public-tools.mjs";
import { chaosCalculate, chaosConvert, chaosWordCount } from "./chaos-utilities.mjs";

const catalog = Object.freeze([
  { name: "site.search", category: "navigation", description: "Find curated Knightfall pages and destinations.", access: "owner", mutates: false },
  { name: "site.help", category: "guidance", description: "Find site help, community guidance, and Creator Foundry lessons.", access: "owner", mutates: false },
  { name: "site.games", category: "navigation", description: "Find the Chaos Cartridge destination.", access: "owner", mutates: false },
  { name: "utility.calculate", category: "utility", description: "Evaluate bounded arithmetic expressions without eval.", access: "owner", mutates: false },
  { name: "utility.convert", category: "utility", description: "Convert supported units using deterministic conversion factors.", access: "owner", mutates: false },
  { name: "utility.word_count", category: "utility", description: "Count words, characters, lines, and reading time.", access: "owner", mutates: false }
]);

const handlers = Object.freeze({
  "site.search": publicChaosHandlers["site.search"],
  "site.help": publicChaosHandlers["site.help"],
  "site.games": publicChaosHandlers["site.games"],
  "utility.calculate": ({ input }) => chaosCalculate(input || {}),
  "utility.convert": ({ input }) => chaosConvert(input || {}),
  "utility.word_count": ({ input }) => chaosWordCount(input || {})
});

export function listChaosTools() {
  return catalog.map(({ name, category, description, access, mutates }) => ({
    name, category, description, access, mutates
  }));
}

export async function executeChaosTool(name, input = {}) {
  if (typeof name !== "string" || !Object.hasOwn(handlers, name)) {
    return { ok: false, error: "Unknown tool. Use the available tool catalog." };
  }
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { ok: false, error: "Tool input must be an object." };
  }
  try {
    const result = await handlers[name]({ input });
    return { ok: true, tool: name, result };
  } catch (error) {
    return {
      ok: false,
      tool: name,
      error: error instanceof Error ? error.message : "Tool execution failed."
    };
  }
}

export async function detectChaosToolIntent(message) {
  const text = typeof message === "string" ? message.trim().slice(0, 4000) : "";
  if (!text) return null;

  const wordCount = text.match(/^(?:please\s+)?(?:count\s+words|word\s+count)\s*(?:in|:)?\s*([\s\S]{1,3000})$/i);
  if (wordCount) return executeChaosTool("utility.word_count", { text: wordCount[1] });

  const calculation = text.match(/^(?:please\s+)?(?:calculate|compute|what\s+is)\s+([0-9+*/().%\s-]{1,100})\??$/i);
  if (calculation) return executeChaosTool("utility.calculate", { expression: calculation[1] });

  if (/\b(?:where\s+is|find|search|locate|show\s+me)\b/i.test(text) &&
      /\b(?:knightfall|site|page|workspace|creator\s+foundry|chaos\s+cartridge|chaosphere|madhouse)\b/i.test(text)) {
    return executeChaosTool("site.search", { query: text });
  }

  if (/\b(?:how\s+do\s+i\s+use|teach\s+me|walk\s+me\s+through|help\s+me\s+with|stuck\s+on)\b/i.test(text) &&
      /\b(?:visual\s+lab|code\s+studio|chaos\s+forge|knightfall\s+scribe|textract|crucible|production\s+lab|atlas\s+packer|tilemap)\b/i.test(text)) {
    return executeChaosTool("site.help", { topic: text });
  }

  return null;
}
