CREATE TABLE IF NOT EXISTS notes (user_id TEXT PRIMARY KEY, body TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS close_friends (owner TEXT NOT NULL, friend TEXT NOT NULL, PRIMARY KEY (owner, friend));
CREATE TABLE IF NOT EXISTS close_mode (user_id TEXT PRIMARY KEY);
CREATE TABLE IF NOT EXISTS story_close (story_id TEXT PRIMARY KEY);
