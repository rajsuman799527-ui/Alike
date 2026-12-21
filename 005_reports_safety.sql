-- Reports with a reason, details, what was reported and proof screenshots (stored privately in D1, no R2 needed)
ALTER TABLE reports ADD COLUMN kind TEXT NOT NULL DEFAULT 'user';
ALTER TABLE reports ADD COLUMN ref TEXT;
ALTER TABLE reports ADD COLUMN details TEXT;
ALTER TABLE reports ADD COLUMN status TEXT NOT NULL DEFAULT 'open';
ALTER TABLE reports ADD COLUMN handled_at TEXT;
CREATE INDEX IF NOT EXISTS idx_reports_status ON reports(status, created_at);
CREATE INDEX IF NOT EXISTS idx_reports_reported ON reports(reported);
CREATE TABLE IF NOT EXISTS report_evidence (id TEXT PRIMARY KEY, report_id TEXT NOT NULL, mime TEXT NOT NULL, data TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE INDEX IF NOT EXISTS idx_evidence_report ON report_evidence(report_id);
-- Temporary chat cool-down after repeated contact-sharing attempts
ALTER TABLE users ADD COLUMN mute_until TEXT;
