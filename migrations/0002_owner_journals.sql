CREATE TABLE IF NOT EXISTS moon_journal (
  entry_date TEXT PRIMARY KEY,
  phase_index INTEGER,
  phase_at TEXT,
  time_zone TEXT,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  version TEXT NOT NULL,
  deleted_at TEXT,
  prompt_text TEXT
);

CREATE TABLE IF NOT EXISTS shadow_journal (
  entry_date TEXT PRIMARY KEY,
  prompt_key TEXT,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  version TEXT NOT NULL,
  deleted_at TEXT
);

INSERT OR IGNORE INTO schema_migrations(version, name)
VALUES (2, 'owner-only Moonology and Shadow Work journals');
