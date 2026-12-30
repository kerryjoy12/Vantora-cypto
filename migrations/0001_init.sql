-- Cloudflare D1 storage for Vantora (local/dev and Blogger sync state).
CREATE TABLE IF NOT EXISTS app_storage (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL
);