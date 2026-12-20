-- CragBeta PostgreSQL Schema
-- Normalized relational schema for climbing routes, ascents, beta guides, votes, and comments.

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  display_name TEXT NOT NULL,
  home_crag TEXT NOT NULL DEFAULT '',
  height_cm INTEGER NOT NULL DEFAULT 175 CHECK (height_cm >= 100 AND height_cm <= 240),
  ape_index_cm INTEGER NOT NULL DEFAULT 0 CHECK (ape_index_cm >= -30 AND ape_index_cm <= 30),
  avatar_color TEXT NOT NULL DEFAULT '#C85A32',
  bio TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS crags (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  region TEXT NOT NULL,
  rock_type TEXT NOT NULL,
  approach_minutes INTEGER NOT NULL CHECK (approach_minutes >= 0),
  description TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS routes (
  id TEXT PRIMARY KEY,
  crag_id TEXT NOT NULL REFERENCES crags(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  grade_pl TEXT NOT NULL,
  grade_fr TEXT NOT NULL,
  style TEXT NOT NULL CHECK (style IN ('sport', 'boulder', 'trad')),
  length_meters INTEGER NOT NULL CHECK (length_meters > 0 AND length_meters <= 1000),
  bolts_count INTEGER NOT NULL DEFAULT 0 CHECK (bolts_count >= 0),
  rock_type TEXT NOT NULL,
  description TEXT NOT NULL,
  wall_preset TEXT NOT NULL DEFAULT 'limestone_overhang',
  created_by TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ascents (
  id TEXT PRIMARY KEY,
  route_id TEXT NOT NULL REFERENCES routes(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  style TEXT NOT NULL CHECK (style IN ('OS', 'Flash', 'RP', 'PP', 'TR')),
  attempts INTEGER NOT NULL DEFAULT 1 CHECK (attempts >= 1),
  climbed_at DATE NOT NULL,
  perceived_grade TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS beta_guides (
  id TEXT PRIMARY KEY,
  route_id TEXT NOT NULL REFERENCES routes(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  key_tags TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS beta_steps (
  id TEXT PRIMARY KEY,
  beta_id TEXT NOT NULL REFERENCES beta_guides(id) ON DELETE CASCADE,
  step_number INTEGER NOT NULL CHECK (step_number >= 1),
  hold_x NUMERIC(5, 2) NOT NULL CHECK (hold_x >= 0 AND hold_x <= 100),
  hold_y NUMERIC(5, 2) NOT NULL CHECK (hold_y >= 0 AND hold_y <= 100),
  limb TEXT NOT NULL CHECK (limb IN ('LH', 'RH', 'LF', 'RF', 'BODY')),
  hold_type TEXT NOT NULL,
  description TEXT NOT NULL,
  UNIQUE (beta_id, step_number)
);

CREATE TABLE IF NOT EXISTS beta_votes (
  id TEXT PRIMARY KEY,
  beta_id TEXT NOT NULL REFERENCES beta_guides(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (beta_id, user_id)
);

CREATE TABLE IF NOT EXISTS comments (
  id TEXT PRIMARY KEY,
  beta_id TEXT NOT NULL REFERENCES beta_guides(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  body TEXT NOT NULL CHECK (char_length(trim(body)) > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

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

CREATE TABLE IF NOT EXISTS climbing_trips (
  id TEXT PRIMARY KEY,
  crag_id TEXT NOT NULL REFERENCES crags(id) ON DELETE CASCADE,
  host_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  trip_date DATE NOT NULL,
  meeting_time TEXT NOT NULL DEFAULT '08:00',
  departure_city TEXT NOT NULL,
  spots_total INTEGER NOT NULL CHECK (spots_total BETWEEN 2 AND 12),
  min_grade_pl TEXT NOT NULL DEFAULT 'V',
  max_grade_pl TEXT NOT NULL DEFAULT 'VI.3',
  style TEXT NOT NULL CHECK (style IN ('sport', 'boulder', 'trad', 'mixed')),
  gear_notes TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'full', 'completed', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trip_participants (
  id TEXT PRIMARY KEY,
  trip_id TEXT NOT NULL REFERENCES climbing_trips(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role TEXT NOT NULL DEFAULT 'climber' CHECK (role IN ('host', 'climber')),
  gear_bringing TEXT NOT NULL DEFAULT '',
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (trip_id, user_id)
);

-- Indexes on frequently filtered and joined columns
CREATE INDEX IF NOT EXISTS idx_routes_crag_id ON routes(crag_id);
CREATE INDEX IF NOT EXISTS idx_routes_style ON routes(style);
CREATE INDEX IF NOT EXISTS idx_routes_grade_pl ON routes(grade_pl);
CREATE INDEX IF NOT EXISTS idx_ascents_user_id ON ascents(user_id);
CREATE INDEX IF NOT EXISTS idx_ascents_route_id ON ascents(route_id);
CREATE INDEX IF NOT EXISTS idx_ascents_climbed_at ON ascents(climbed_at DESC);
CREATE INDEX IF NOT EXISTS idx_beta_guides_route_id ON beta_guides(route_id);
CREATE INDEX IF NOT EXISTS idx_beta_guides_user_id ON beta_guides(user_id);
CREATE INDEX IF NOT EXISTS idx_beta_steps_beta_id ON beta_steps(beta_id, step_number);
CREATE INDEX IF NOT EXISTS idx_beta_votes_beta_id ON beta_votes(beta_id);
CREATE INDEX IF NOT EXISTS idx_comments_beta_id ON comments(beta_id, created_at);
CREATE INDEX IF NOT EXISTS idx_user_projects_user_id ON user_projects(user_id);
CREATE INDEX IF NOT EXISTS idx_crag_conditions_crag_reported ON crag_conditions(crag_id, reported_at DESC);
CREATE INDEX IF NOT EXISTS idx_climbing_trips_crag_date ON climbing_trips(crag_id, trip_date);
CREATE INDEX IF NOT EXISTS idx_climbing_trips_status_date ON climbing_trips(status, trip_date);
CREATE INDEX IF NOT EXISTS idx_trip_participants_trip_id ON trip_participants(trip_id);
