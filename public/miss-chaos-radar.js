(() => {
  "use strict";
  const byId = (id) => document.getElementById(id);
  const panel = byId("chaos-radar");
  const open = byId("chaos-radar-open");
  const close = byId("chaos-radar-close");
  const status = byId("radar-status");
  const results = byId("radar-results");
  if (!panel || !open || !close || !status || !results) return;
  const tabs = [...panel.querySelectorAll("[data-radar-mode]")];
  let mode = "moon";
  let pending;

  function node(tag, text) {
    const item = document.createElement(tag);
    if (text !== undefined) item.textContent = text;
    return item;
  }
  function card(title, detail) {
    const article = node("article");
    article.className = "radar-card";
    article.append(node("h3", title), node("p", detail));
    results.append(article);
    return article;
  }
  function link(text, path) {
    const allowed = new Set(["/moonology.html", "/shadow-work.html", "/shadow-work.html#journal"]);
    const item = node("a", text);
    item.href = allowed.has(path) ? path : "/miss-chaos.html";
    return item;
  }
  function draft(text) {
    const button = node("button", "Discuss with Miss Chaos");
    button.type = "button";
    button.addEventListener("click", () => {
      const composer = byId("message-input");
      if (!composer || composer.disabled) {
        status.textContent = "Open one of your own conversations before discussing this.";
        return;
      }
      const next = [composer.value.trim(), text].filter(Boolean).join("\n\n");
      if (next.length > composer.maxLength) {
        status.textContent = "Your draft is full. Shorten it before adding this.";
        return;
      }
      composer.value = next;
      composer.dispatchEvent(new Event("input", { bubbles: true }));
      panel.close();
      composer.focus();
    });
    return button;
  }
  function render(data) {
    results.replaceChildren();
    if (data.kind === "moon") {
      const next = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(data.next_at));
      const item = card(data.icon + " " + data.phase, data.illumination + "% illuminated");
      item.append(node("p", "Next primary phase: " + data.next_phase + " · " + next + " (local time)"));
      item.append(node("p", data.prompt), link("Open Moonology", data.url));
      item.append(draft("What is the current Moon phase? It is " + data.phase + ", " + data.illumination + "% illuminated. Give me a grounded, optional reflection based on this phase."));
      status.textContent = "Calculated from the current sky position. Reflection is optional, not a prediction.";
      return;
    }
    if (data.kind === "shadow") {
      const item = card(data.name, data.cue);
      item.append(node("p", data.question), link("Open Shadow Journal", data.journal_url));
      item.append(draft("Help me reflect on this optional Shadow Work prompt about " + data.name + ": " + data.question));
      status.textContent = "A reflection prompt, not a diagnosis or instruction.";
      return;
    }
    throw new Error("Radar returned an unexpected response.");
  }
  async function load() {
    pending?.abort();
    const controller = new AbortController();
    pending = controller;
    results.replaceChildren();
    status.textContent = "Tuning in…";
    try {
      const response = await fetch("/api/chaos/radar?kind=" + encodeURIComponent(mode), {
        credentials: "include", cache: "no-store", signal: controller.signal
      });
      const data = await response.json().catch(() => ({}));
      if (controller !== pending || !panel.open) return;
      if (!response.ok) throw new Error(data.error || "Radar is temporarily unavailable.");
      render(data);
    } catch (error) {
      if (controller === pending && panel.open && error.name !== "AbortError") status.textContent = error.message || "Could not reach Radar.";
    }
  }
  for (const tab of tabs) {
    tab.addEventListener("click", () => {
      if (tab.disabled) return;
      mode = tab.dataset.radarMode;
      for (const item of tabs) item.setAttribute("aria-pressed", String(item === tab));
      load();
    });
  }
  open.addEventListener("click", () => { panel.showModal(); load(); });
  close.addEventListener("click", () => panel.close());
  panel.addEventListener("close", () => { pending?.abort(); pending = undefined; });
})();
