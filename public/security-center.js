(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const escape = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[char]));
  async function load() {
    $("error").textContent = "";
    $("events").innerHTML = '<tr><td colspan="6">Loading…</td></tr>';
    try {
      const response = await fetch("/api/security/overview", { credentials:"same-origin", cache:"no-store", headers:{ "Accept":"application/json" } });
      if (!response.ok) throw new Error(response.status === 401 || response.status === 403 ? "Owner authentication is required." : "Security overview is unavailable (" + response.status + ").");
      const data = await response.json();
      $("service-status").textContent = data.service.status;
      $("database-status").textContent = data.dependencies?.database || "Unknown";
      $("storage-status").textContent = data.dependencies?.private_storage || "Unknown";
      $("ledger-status").textContent = data.ledger.status;
      $("latest-event").textContent = data.ledger.latest_at ? new Date(data.ledger.latest_at).toLocaleString() : "No events yet";
      $("integrity-status").textContent = data.ledger.integrity;
      $("auth-denials").textContent = String(data.signals?.authentication_denials_15m ?? 0);
      $("api-failures").textContent = String(data.signals?.api_failures_15m ?? 0);
      const alerts = data.signals?.alerts || [];
      $("alerts").textContent = alerts.length ? alerts.map((alert) => alert.severity.toUpperCase() + ": " + alert.message).join(" ") : "No active threshold alerts.";
      $("events").innerHTML = data.events.length ? data.events.map((event) => '<tr><td>' + escape(new Date(event.created_at).toLocaleString()) + '</td><td>' + escape(event.event_type) + '</td><td>' + escape(event.outcome) + '</td><td>' + escape(event.method + " " + event.path) + '</td><td>' + escape([event.source_ip,event.country_hint].filter(Boolean).join(" · ") || "—") + '</td><td>' + escape(event.request_id || "—") + '</td></tr>').join("") : '<tr><td colspan="6">No security events recorded yet.</td></tr>';
    } catch (error) {
      $("error").textContent = error.message || "Unable to load the security overview.";
      $("service-status").textContent = "Unavailable";
      $("ledger-status").textContent = "Unavailable";
    }
  }
  async function exportLedger() {
    const button = $("export");
    button.disabled = true;
    button.textContent = "Preparing archive…";
    try {
      const all = [];
      let after = 0;
      for (let page = 0; page <= 100; page++) {
        const response = await fetch("/api/security/export?after=" + after + "&limit=1000", {
          credentials: "same-origin", cache: "no-store", headers: { "Accept": "application/json" }
        });
        if (!response.ok) throw new Error("Ledger export failed (" + response.status + ").");
        const data = await response.json();
        if (!Array.isArray(data.events)) throw new Error("The ledger export returned an invalid page.");
        if (page === 100 && data.events.length) throw new Error("Export exceeded the 100,000-event safety limit.");
        all.push(...data.events);
        if (!data.has_more || !data.events.length) {
          const archive = {
            format: "miss-chaos-security-ledger-v1",
            exported_at: new Date().toISOString(),
            event_count: all.length,
            events: all
          };
          const blob = new Blob([JSON.stringify(archive, null, 2)], { type: "application/json" });
          const url = URL.createObjectURL(blob);
          const anchor = document.createElement("a");
          anchor.href = url;
          anchor.download = "miss-chaos-security-ledger-" + new Date().toISOString().replace(/[:.]/g, "-") + ".json";
          document.body.appendChild(anchor);
          anchor.click();
          anchor.remove();
          URL.revokeObjectURL(url);
          button.textContent = "Export ledger archive";
          button.disabled = false;
          return;
        }
        after = Number(data.next_after);
        if (!Number.isSafeInteger(after) || after <= 0) throw new Error("The ledger export cursor was invalid.");
        button.textContent = "Exporting " + all.length + " events…";
      }
      throw new Error("Export could not reach a complete final page.");
    } catch (error) {
      $("error").textContent = error.message || "Unable to export the security ledger.";
      button.textContent = "Export ledger archive";
      button.disabled = false;
    }
  }
  $("export").addEventListener("click", exportLedger);
  $("refresh").addEventListener("click", load);
  load();
})();