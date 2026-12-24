CREATE TABLE IF NOT EXISTS owner_files (
  id TEXT PRIMARY KEY,
  object_key TEXT NOT NULL UNIQUE,
  file_name TEXT NOT NULL,
  content_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL CHECK (size_bytes > 0 AND size_bytes <= 10485760),
  sha256 TEXT NOT NULL,
  created_at TEXT NOT NULL,
  deleted_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_owner_files_created
  ON owner_files(created_at DESC);

INSERT OR IGNORE INTO schema_migrations(version, name)
VALUES (3, 'private owner file metadata and R2 object references');
