CREATE TABLE IF NOT EXISTS security_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_type TEXT NOT NULL,
  outcome TEXT NOT NULL CHECK (outcome IN ('success','failure','denied','warning','info')),
  actor_subject TEXT NOT NULL DEFAULT 'owner',
  request_id TEXT,
  method TEXT NOT NULL,
  path TEXT NOT NULL,
  source_ip TEXT,
  user_agent TEXT,
  country_hint TEXT,
  details_json TEXT NOT NULL DEFAULT '{}',
  previous_digest TEXT,
  digest TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_security_events_created
  ON security_events(created_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS idx_security_events_type_created
  ON security_events(event_type, created_at DESC);

CREATE TRIGGER IF NOT EXISTS security_events_no_update
BEFORE UPDATE ON security_events
BEGIN
  SELECT RAISE(ABORT, 'security event ledger is append-only');
END;

CREATE TRIGGER IF NOT EXISTS security_events_no_delete
BEFORE DELETE ON security_events
BEGIN
  SELECT RAISE(ABORT, 'security event ledger is append-only');
END;

CREATE TABLE IF NOT EXISTS security_monitor_state (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

INSERT OR IGNORE INTO schema_migrations(version, name)
VALUES (4, 'owner-only append-only security event ledger and monitor state');