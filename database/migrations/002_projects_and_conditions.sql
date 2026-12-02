-- Migration 002: Add user_projects (climbing project tracker / ticklist)
-- and crag_conditions (community rock & weather condition reports).

CREATE TABLE IF NOT EXISTS user_projects (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  route_id TEXT NOT NULL REFERENCES routes(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'planned' CHECK (status IN ('planned', 'working', 'close', 'sent')),
  priority INTEGER NOT NULL DEFAULT 2 CHECK (priority BETWEEN 1 AND 3),
  sessions_count INTEGER NOT NULL DEFAULT 0 CHECK (sessions_count >= 0),
  highpoint_note TEXT NOT NULL DEFAULT '',
  target_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, route_id)
);

CREATE TABLE IF NOT EXISTS crag_conditions (
  id TEXT PRIMARY KEY,
  crag_id TEXT NOT NULL REFERENCES crags(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  rock_status TEXT NOT NULL CHECK (rock_status IN ('dry', 'damp', 'wet', 'icy')),
  friction TEXT NOT NULL CHECK (friction IN ('great', 'good', 'poor')),
  crowd_level TEXT NOT NULL CHECK (crowd_level IN ('quiet', 'moderate', 'busy')),
  temperature_c INTEGER NOT NULL CHECK (temperature_c BETWEEN -30 AND 50),
  notes TEXT NOT NULL DEFAULT '',
  reported_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_projects_user_id ON user_projects(user_id);
CREATE INDEX IF NOT EXISTS idx_crag_conditions_crag_reported ON crag_conditions(crag_id, reported_at DESC);
