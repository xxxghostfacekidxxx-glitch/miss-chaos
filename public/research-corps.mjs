const $ = (id) => document.getElementById(id);
const state = { roster: null, mode: "66" };
function node(tag, cls, value) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (value !== undefined) el.textContent = String(value);
  return el;
}
function currentRows() {
  if (!state.roster) return [];
  return state.mode === "66" ? state.roster.corps66 : state.roster.fleet;
}
function render() {
  const list = $("research-list");
  const query = $("research-filter").value.trim().toLowerCase();
  list.replaceChildren();
  const rows = currentRows().filter((item) =>
    [item.name, item.divisionName, item.division, ...(item.topics || []), ...(item.sources || [])]
      .join(" ").toLowerCase().includes(query)
  );
  for (const item of rows) {
    const card = node("article", "research-card");
    card.append(node("h2", "", item.name));
    card.append(node("p", "research-division", item.divisionName));
    const topics = node("ul", "research-topics");
    for (const topic of item.topics || []) topics.append(node("li", "", topic));
    card.append(topics);
    if (item.sources?.length) card.append(node("p", "research-sources", "Source adapters: " + item.sources.join(" · ")));
    list.append(card);
  }
  const label = state.mode === "66" ? "66 specialist roles" : "100 research-fleet roles";
  $("research-status").textContent = rows.length + " of " + label + " shown. " + state.roster.notice;
}
function setMode(mode) {
  state.mode = mode;
  $("research-tab-66").setAttribute("aria-pressed", String(mode === "66"));
  $("research-tab-100").setAttribute("aria-pressed", String(mode === "100"));
  render();
}
$("research-filter").addEventListener("input", render);
$("research-tab-66").addEventListener("click", () => setMode("66"));
$("research-tab-100").addEventListener("click", () => setMode("100"));
try {
  const response = await fetch("/api/research/rosters", { credentials: "same-origin", headers: { accept: "application/json" } });
  if (!response.ok) throw new Error(response.status === 401 ? "Owner authentication is required." : "Research roster is unavailable.");
  state.roster = await response.json();
  if (!Array.isArray(state.roster.corps66) || !Array.isArray(state.roster.fleet)) throw new Error("Roster response is invalid.");
  render();
} catch (error) {
  $("research-status").textContent = error.message || "Could not load the research roster.";
}
