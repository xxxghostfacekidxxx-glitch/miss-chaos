import { GUIDE_AREAS } from "./miss-chaos-guide-core.mjs";

const root = document.querySelector(".mc-guide-shell");
if (root) {
  const $ = (selector) => root.querySelector(selector);
  const doc = root.ownerDocument;
  const cards = $("#mc-guide-cards");
  const cardStatus = $("#mc-guide-card-status");
  const authStatus = $("#mc-guide-auth-status");
  const privatePanel = $("#mc-guide-private");
  const privateTools = $("#mc-guide-member-tools");
  const toolRun = $("#mc-guide-tool-run");
  const toolStatus = $("#mc-guide-tool-status");
  const toolResult = $("#mc-guide-tool-result");

  const setStatus = (node, message) => {
    if (node) node.textContent = String(message || "");
  };
  const create = (tag, cls, text) => {
    const node = doc.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = String(text);
    return node;
  };
  function renderCards() {
    cards.replaceChildren();
    const query = ($("#mc-guide-filter")?.value || "").trim().toLowerCase();
    const matches = GUIDE_AREAS.filter((area) =>
      (area.title + " " + area.detail + " " + area.prompt + " " + area.capabilities.join(" ")).toLowerCase().includes(query)
    );
    for (const area of matches) {
      const article = create("article", "mc-guide-card");
      const header = create("div", "mc-guide-card-head");
      header.append(create("span", "mc-guide-card-icon", area.icon), create("h3", "", area.title));
      const description = create("p", "mc-guide-card-desc", area.detail);
      const facts = create("div", "mc-guide-card-facts", "Standalone migration · owner-only");
      const sample = create("div", "mc-guide-card-prompt");
      sample.append(create("span", "mc-guide-card-prompt-label", "EXAMPLE REQUEST"), create("p", "", area.prompt));
      const actions = create("div", "mc-guide-card-actions");
      const copy = create("button", "mc-guide-copy", "Copy this request");
      copy.type = "button";
      copy.addEventListener("click", async () => {
        try {
          if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
          await navigator.clipboard.writeText(area.prompt);
          setStatus(cardStatus, "Starter prompt copied. Paste it into Miss Chaos whenever you're ready.");
        } catch {
          setStatus(cardStatus, "Clipboard isn't available here. You can still copy the example text manually.");
        }
      });
      const link = create("a", "mc-guide-link", area.routeLabel);
      link.href = area.route;
      actions.append(copy, link);
      article.append(header, description, facts, sample, actions);
      cards.append(article);
    }
    if (!matches.length) cards.append(create("p", "mc-guide-empty", "No matching capability. Try chat, memory, coding, OCR, visual, moon, or research."));
    setStatus(cardStatus, matches.length + " of " + GUIDE_AREAS.length + " areas shown.");
  }

  if (privatePanel) privatePanel.hidden = true;
  if (privateTools) privateTools.hidden = true;
  if (toolRun) toolRun.disabled = true;
  setStatus(authStatus, "This guide describes the standalone owner-only Miss Chaos platform. No member, staff, or partner workspaces are available.");
  setStatus(toolStatus, "Interactive utility endpoints are being migrated. No tool was run.");
  if (toolResult) toolResult.textContent = "No tool was run. The guide does not fabricate test results or claim unavailable integrations.";
  $("#mc-guide-filter")?.addEventListener("input", renderCards);
  renderCards();
}
