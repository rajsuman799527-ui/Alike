ALTER TABLE users ADD COLUMN lang TEXT;
ALTER TABLE users ADD COLUMN bio TEXT;
ALTER TABLE users ADD COLUMN avatar_v INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN streak INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN best_streak INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN active_days INTEGER NOT NULL DEFAULT 0;
ALTER TABLE users ADD COLUMN last_active TEXT;
CREATE TABLE IF NOT EXISTS badges (user_id TEXT NOT NULL, tier INTEGER NOT NULL, earned_at TEXT NOT NULL DEFAULT (datetime('now')), PRIMARY KEY (user_id, tier));
CREATE TABLE IF NOT EXISTS active_log (user_id TEXT NOT NULL, day TEXT NOT NULL, PRIMARY KEY (user_id, day));
-- Questions are now English with new option text: old answers no longer match, so everyone redoes the quiz once.
DELETE FROM answers;
UPDATE users SET profile_completed = 0;
