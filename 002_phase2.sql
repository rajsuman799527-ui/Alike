ALTER TABLE messages ADD COLUMN reply_to TEXT;
ALTER TABLE users ADD COLUMN last_seen TEXT;
ALTER TABLE matches ADD COLUMN common TEXT;
CREATE TABLE IF NOT EXISTS skips (user_id TEXT NOT NULL, skipped_id TEXT NOT NULL, PRIMARY KEY (user_id, skipped_id));
CREATE TABLE IF NOT EXISTS waiting (user_id TEXT PRIMARY KEY, since TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS notifications (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, kind TEXT NOT NULL, ref TEXT, read INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE INDEX IF NOT EXISTS idx_notif_user ON notifications(user_id, read);
