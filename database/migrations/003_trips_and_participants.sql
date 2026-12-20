-- Migration 003: Add climbing_trips and trip_participants
-- (Climbing Trips & Partner Finder / Wypady w skały)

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

CREATE INDEX IF NOT EXISTS idx_climbing_trips_crag_date ON climbing_trips(crag_id, trip_date);
CREATE INDEX IF NOT EXISTS idx_climbing_trips_status_date ON climbing_trips(status, trip_date);
CREATE INDEX IF NOT EXISTS idx_trip_participants_trip_id ON trip_participants(trip_id);
