/* Radar is intentionally paused in the standalone owner-only build.
 * Its former implementation called the Knightfall API directly. Restore it only
 * after equivalent same-origin owner-gated endpoints are implemented and tested.
 */
(() => {
  "use strict";
  const panel = document.getElementById("chaos-radar");
  const open = document.getElementById("chaos-radar-open");
  const close = document.getElementById("chaos-radar-close");
  const status = document.getElementById("radar-status");
  if (!panel || !open || !close || !status) return;
  open.addEventListener("click", () => {
    panel.showModal();
    status.textContent = "Radar is paused while its private, same-origin services are being migrated. Moonology and Shadow Work remain available in the workspace.";
  });
  close.addEventListener("click", () => panel.close());
})();
