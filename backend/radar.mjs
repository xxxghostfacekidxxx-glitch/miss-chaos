import * as Astronomy from "astronomy-engine";
import { lunarSnapshot, phases } from "../public/lunar-phases.mjs";
import { shadowPrompts } from "../public/shadow-prompts.mjs";

export function moonBrief(now = new Date()) {
  const { index, illumination } = lunarSnapshot(Astronomy, now);
  const phase = phases[index];
  const next = Astronomy.SearchMoonQuarter(now);
  return {
    kind: "moon",
    phase: phase.name,
    icon: phase.icon,
    illumination: Math.round(illumination * 100),
    as_of: now.toISOString(),
    next_phase: phases[next.quarter * 2].name,
    next_at: next.time.date.toISOString(),
    prompt: phase.prompt,
    url: "/moonology.html",
  };
}

export function shadowBrief(topic = "", now = new Date()) {
  const key = String(topic || "").trim().toLowerCase();
  const prompt = shadowPrompts.find((item) => item.id === key || item.name.toLowerCase() === key)
    || shadowPrompts[Math.floor(now.getTime() / 86400000) % shadowPrompts.length];
  return {
    kind: "shadow",
    ...prompt,
    url: "/shadow-work.html",
    journal_url: "/shadow-work.html#journal",
  };
}
