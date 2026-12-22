CREATE TABLE IF NOT EXISTS post_views (post_id TEXT NOT NULL, user_id TEXT NOT NULL, PRIMARY KEY (post_id, user_id));
CREATE INDEX IF NOT EXISTS idx_posts_new ON posts(created_at, id);
