CREATE TABLE IF NOT EXISTS restrictions (owner TEXT NOT NULL, target TEXT NOT NULL, PRIMARY KEY (owner, target));
CREATE TABLE IF NOT EXISTS comment_filters (user_id TEXT PRIMARY KEY, words TEXT NOT NULL);
