CREATE TABLE IF NOT EXISTS private_accounts (user_id TEXT PRIMARY KEY);
CREATE TABLE IF NOT EXISTS follow_requests (follower TEXT NOT NULL, followee TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (follower, followee));
