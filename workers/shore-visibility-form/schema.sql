CREATE TABLE IF NOT EXISTS submissions (
  id TEXT PRIMARY KEY,
  business TEXT NOT NULL,
  town TEXT NOT NULL,
  website TEXT NOT NULL DEFAULT '',
  no_website INTEGER NOT NULL DEFAULT 0,
  business_type TEXT NOT NULL,
  service_term TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  ip_hash TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'received',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  report_sent_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_submissions_email_created ON submissions (email, created_at);
CREATE INDEX IF NOT EXISTS idx_submissions_ip_created ON submissions (ip_hash, created_at);
