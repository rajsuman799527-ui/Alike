CREATE TABLE IF NOT EXISTS penalties (sub_hash TEXT PRIMARY KEY, status TEXT NOT NULL, strikes INTEGER NOT NULL DEFAULT 0, mute_until TEXT);
CREATE TABLE IF NOT EXISTS repost_first (post_id TEXT NOT NULL, user_id TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (post_id, user_id));
