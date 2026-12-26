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
  $("refresh").addEventListener("click", load);
  load();
})();