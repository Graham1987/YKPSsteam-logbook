-- Development smoke test only. No student records.
CREATE TABLE IF NOT EXISTS integration_probe (
  id TEXT PRIMARY KEY CHECK (id = 'synthetic-test'),
  value TEXT NOT NULL CHECK (value = 'connection-test'),
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT OR IGNORE INTO integration_probe (id, value) VALUES ('synthetic-test', 'connection-test');
