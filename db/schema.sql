CREATE TABLE IF NOT EXISTS feature_runs (
  id SERIAL PRIMARY KEY,
  feature_id TEXT NOT NULL,
  notion_page_id TEXT NOT NULL,
  github_pr_number INT,
  github_username TEXT,
  stage TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  claude_call1_input TEXT,
  claude_call1_output TEXT,
  claude_call2_input TEXT,
  claude_call2_output TEXT,
  claude_call3_input TEXT,
  claude_call3_output TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
