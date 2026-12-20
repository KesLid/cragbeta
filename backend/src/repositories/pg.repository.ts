import crypto from 'crypto';
import { Pool } from 'pg';
import {
  Ascent,
  AscentFilters,
  AscentStyle,
  BetaGuide,
  BetaStep,
  ClimbingTrip,
  Comment,
  ConditionFilters,
  Crag,
  CragCondition,
  CreateAscentInput,
  CreateBetaGuideInput,
  CreateCommentInput,
  CreateConditionInput,
  CreateProjectInput,
  CreateRouteInput,
  CreateTripInput,
  CreateUserInput,
  CrowdLevel,
  FrictionLevel,
  JoinTripResult,
  LeaveTripResult,
  Limb,
  ProjectFilters,
  ProjectPriority,
  ProjectStatus,
  RockStatus,
  Route,
  RouteFilters,
  RouteStyle,
  TripFilters,
  TripParticipant,
  TripParticipantRole,
  TripStatus,
  TripStyle,
  UpdateProjectInput,
  User,
  UserProject,
  UserWithPassword,
  VoteToggleResult,
} from '../types';
import { CragBetaRepository } from './repository.interface';

function toIsoString(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

function toDateOnlyString(value: Date | string): string {
  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }
  return String(value).slice(0, 10);
}

interface UserRow {
  id: string;
  username: string;
  password_hash: string;
  display_name: string;
  home_crag: string;
  height_cm: number | null;
  ape_index_cm: number | null;
  avatar_color: string;
  bio: string;
  created_at: Date | string;
}

interface CragRow {
  id: string;
  name: string;
  region: string;
  rock_type: string;
  approach_minutes: number;
  description: string;
}

interface RouteRow {
  id: string;
  crag_id: string;
  crag_name: string;
  name: string;
  grade_pl: string;
  grade_fr: string;
  style: RouteStyle;
  length_meters: number;
  bolts_count: number;
  rock_type: string;
  description: string;
  avg_rating: string | number | null;
  ascents_count: string | number;
  beta_count: string | number;
  wall_preset: string;
  created_by: string;
  created_at: Date | string;
}

interface AscentRow {
  id: string;
  route_id: string;
  route_name: string;
  route_grade_pl: string;
  crag_name: string;
  user_id: string;
  user_display_name: string;
  style: AscentStyle;
  attempts: number;
  climbed_at: Date | string;
  perceived_grade: string;
  rating: number;
  notes: string;
  created_at: Date | string;
}

interface BetaGuideRow {
  id: string;
  route_id: string;
  user_id: string;
  user_display_name: string;
  user_height_cm: number | null;
  user_ape_index_cm: number | null;
  title: string;
  summary: string;
  key_tags: string[] | null;
  votes_count: string | number;
  user_has_voted: boolean;
  comments_count: string | number;
  created_at: Date | string;
}

interface BetaStepRow {
  beta_id: string;
  step_number: number;
  hold_x: string | number;
  hold_y: string | number;
  limb: Limb;
  hold_type: string;
  description: string;
}

interface CommentRow {
  id: string;
  beta_id: string;
  user_id: string;
  user_display_name: string;
  body: string;
  created_at: Date | string;
}

interface ProjectRow {
  id: string;
  user_id: string;
  route_id: string;
  route_name: string;
  route_grade_pl: string;
  route_grade_fr: string;
  crag_id: string;
  crag_name: string;
  status: ProjectStatus;
  priority: number;
  sessions_count: number;
  highpoint_note: string;
  target_date: Date | string | null;
  created_at: Date | string;
  updated_at: Date | string;
}

interface ConditionRow {
  id: string;
  crag_id: string;
  crag_name: string;
  user_id: string;
  user_display_name: string;
  rock_status: RockStatus;
  friction: FrictionLevel;
  crowd_level: CrowdLevel;
  temperature_c: number;
  notes: string;
  reported_at: Date | string;
}

interface TripRow {
  id: string;
  crag_id: string;
  crag_name: string;
  host_user_id: string;
  host_display_name: string;
  title: string;
  trip_date: Date | string;
  meeting_time: string;
  departure_city: string;
  spots_total: number;
  min_grade_pl: string;
  max_grade_pl: string;
  style: TripStyle;
  gear_notes: string;
  description: string;
  status: TripStatus;
  created_at: Date | string;
}

interface TripParticipantRow {
  id: string;
  trip_id: string;
  user_id: string;
  user_display_name: string;
  role: TripParticipantRole;
  gear_bringing: string;
  joined_at: Date | string;
}

function mapUser(row: UserRow): User {
  return {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    homeCrag: row.home_crag,
    heightCm: Number(row.height_cm ?? 175),
    apeIndexCm: Number(row.ape_index_cm ?? 0),
    avatarColor: row.avatar_color,
    bio: row.bio,
    createdAt: toIsoString(row.created_at),
  };
}

function mapUserWithPassword(row: UserRow): UserWithPassword {
  return {
    ...mapUser(row),
    passwordHash: row.password_hash,
  };
}

function mapCrag(row: CragRow): Crag {
  return {
    id: row.id,
    name: row.name,
    region: row.region,
    rockType: row.rock_type,
    approachMinutes: Number(row.approach_minutes),
    description: row.description,
  };
}

function mapRoute(row: RouteRow): Route {
  return {
    id: row.id,
    cragId: row.crag_id,
    cragName: row.crag_name,
    name: row.name,
    gradePl: row.grade_pl,
    gradeFr: row.grade_fr,
    style: row.style,
    lengthMeters: Number(row.length_meters),
    boltsCount: Number(row.bolts_count),
    rockType: row.rock_type,
    description: row.description,
    avgRating: row.avg_rating !== null ? Math.round(Number(row.avg_rating) * 10) / 10 : 0,
    ascentsCount: Number(row.ascents_count),
    betaCount: Number(row.beta_count),
    wallPreset: row.wall_preset,
    createdBy: row.created_by,
    createdAt: toIsoString(row.created_at),
  };
}

function mapAscent(row: AscentRow): Ascent {
  return {
    id: row.id,
    routeId: row.route_id,
    routeName: row.route_name,
    routeGradePl: row.route_grade_pl,
    cragName: row.crag_name,
    userId: row.user_id,
    userDisplayName: row.user_display_name,
    style: row.style,
    attempts: Number(row.attempts),
    climbedAt: toDateOnlyString(row.climbed_at),
    perceivedGrade: row.perceived_grade,
    rating: Number(row.rating),
    notes: row.notes,
    createdAt: toIsoString(row.created_at),
  };
}

function mapBetaStep(row: BetaStepRow): BetaStep {
  return {
    stepNumber: Number(row.step_number),
    holdX: Number(row.hold_x),
    holdY: Number(row.hold_y),
    limb: row.limb,
    holdType: row.hold_type,
    description: row.description,
  };
}

function mapComment(row: CommentRow): Comment {
  return {
    id: row.id,
    betaId: row.beta_id,
    userId: row.user_id,
    userDisplayName: row.user_display_name,
    body: row.body,
    createdAt: toIsoString(row.created_at),
  };
}

function mapProject(row: ProjectRow): UserProject {
  return {
    id: row.id,
    userId: row.user_id,
    routeId: row.route_id,
    routeName: row.route_name,
    routeGradePl: row.route_grade_pl,
    routeGradeFr: row.route_grade_fr,
    cragId: row.crag_id,
    cragName: row.crag_name,
    status: row.status,
    priority: Number(row.priority) as ProjectPriority,
    sessionsCount: Number(row.sessions_count),
    highpointNote: row.highpoint_note,
    targetDate: row.target_date ? toDateOnlyString(row.target_date) : null,
    createdAt: toIsoString(row.created_at),
    updatedAt: toIsoString(row.updated_at),
  };
}

function mapCondition(row: ConditionRow): CragCondition {
  return {
    id: row.id,
    cragId: row.crag_id,
    cragName: row.crag_name,
    userId: row.user_id,
    userDisplayName: row.user_display_name,
    rockStatus: row.rock_status,
    friction: row.friction,
    crowdLevel: row.crowd_level,
    temperatureC: Number(row.temperature_c),
    notes: row.notes,
    reportedAt: toIsoString(row.reported_at),
  };
}

function mapTripParticipant(row: TripParticipantRow): TripParticipant {
  return {
    id: row.id,
    tripId: row.trip_id,
    userId: row.user_id,
    userDisplayName: row.user_display_name,
    role: row.role,
    gearBringing: row.gear_bringing,
    joinedAt: toIsoString(row.joined_at),
  };
}

function mapTrip(
  row: TripRow,
  participants: TripParticipant[],
  viewerUserId?: string
): ClimbingTrip {
  return {
    id: row.id,
    cragId: row.crag_id,
    cragName: row.crag_name,
    hostUserId: row.host_user_id,
    hostDisplayName: row.host_display_name,
    title: row.title,
    tripDate: toDateOnlyString(row.trip_date),
    meetingTime: row.meeting_time,
    departureCity: row.departure_city,
    spotsTotal: Number(row.spots_total),
    spotsTaken: participants.length,
    minGradePl: row.min_grade_pl,
    maxGradePl: row.max_grade_pl,
    style: row.style,
    gearNotes: row.gear_notes,
    description: row.description,
    status: row.status,
    participants,
    userJoined: viewerUserId ? participants.some((p) => p.userId === viewerUserId) : false,
    createdAt: toIsoString(row.created_at),
  };
}

const ROUTE_SELECT_SQL = `
  SELECT
    r.id,
    r.crag_id,
    c.name AS crag_name,
    r.name,
    r.grade_pl,
    r.grade_fr,
    r.style,
    r.length_meters,
    r.bolts_count,
    r.rock_type,
    r.description,
    ROUND(AVG(a.rating)::numeric, 1) AS avg_rating,
    COUNT(DISTINCT a.id)::int AS ascents_count,
    COUNT(DISTINCT bg.id)::int AS beta_count,
    r.wall_preset,
    r.created_by,
    r.created_at
  FROM routes r
  INNER JOIN crags c ON c.id = r.crag_id
  LEFT JOIN ascents a ON a.route_id = r.id
  LEFT JOIN beta_guides bg ON bg.route_id = r.id
`;

const ASCENT_SELECT_SQL = `
  SELECT
    a.id,
    a.route_id,
    r.name AS route_name,
    r.grade_pl AS route_grade_pl,
    c.name AS crag_name,
    a.user_id,
    u.display_name AS user_display_name,
    a.style,
    a.attempts,
    a.climbed_at,
    a.perceived_grade,
    a.rating,
    a.notes,
    a.created_at
  FROM ascents a
  INNER JOIN routes r ON r.id = a.route_id
  INNER JOIN crags c ON c.id = r.crag_id
  INNER JOIN users u ON u.id = a.user_id
`;

const PROJECT_SELECT_SQL = `
  SELECT
    p.id,
    p.user_id,
    p.route_id,
    r.name AS route_name,
    r.grade_pl AS route_grade_pl,
    r.grade_fr AS route_grade_fr,
    r.crag_id,
    c.name AS crag_name,
    p.status,
    p.priority,
    p.sessions_count,
    p.highpoint_note,
    p.target_date,
    p.created_at,
    p.updated_at
  FROM user_projects p
  INNER JOIN routes r ON r.id = p.route_id
  INNER JOIN crags c ON c.id = r.crag_id
`;

const CONDITION_SELECT_SQL = `
  SELECT
    cc.id,
    cc.crag_id,
    c.name AS crag_name,
    cc.user_id,
    u.display_name AS user_display_name,
    cc.rock_status,
    cc.friction,
    cc.crowd_level,
    cc.temperature_c,
    cc.notes,
    cc.reported_at
  FROM crag_conditions cc
  INNER JOIN crags c ON c.id = cc.crag_id
  INNER JOIN users u ON u.id = cc.user_id
`;

const TRIP_SELECT_SQL = `
  SELECT
    t.id,
    t.crag_id,
    c.name AS crag_name,
    t.host_user_id,
    u.display_name AS host_display_name,
    t.title,
    t.trip_date,
    t.meeting_time,
    t.departure_city,
    t.spots_total,
    t.min_grade_pl,
    t.max_grade_pl,
    t.style,
    t.gear_notes,
    t.description,
    t.status,
    t.created_at
  FROM climbing_trips t
  INNER JOIN crags c ON c.id = t.crag_id
  INNER JOIN users u ON u.id = t.host_user_id
`;

const TRIP_PARTICIPANT_SELECT_SQL = `
  SELECT
    tp.id,
    tp.trip_id,
    tp.user_id,
    u.display_name AS user_display_name,
    tp.role,
    tp.gear_bringing,
    tp.joined_at
  FROM trip_participants tp
  INNER JOIN users u ON u.id = tp.user_id
`;

export class PgRepository implements CragBetaRepository {
  public readonly storageKind = 'postgres' as const;

  constructor(private readonly pool: Pool) {}

  async findUserById(id: string): Promise<User | null> {
    const result = await this.pool.query<UserRow>(
      `SELECT id, username, password_hash, display_name, home_crag, height_cm, ape_index_cm, avatar_color, bio, created_at
       FROM users
       WHERE id = $1`,
      [id]
    );
    return result.rows[0] ? mapUser(result.rows[0]) : null;
  }

  async findUserByUsername(username: string): Promise<UserWithPassword | null> {
    const result = await this.pool.query<UserRow>(
      `SELECT id, username, password_hash, display_name, home_crag, height_cm, ape_index_cm, avatar_color, bio, created_at
       FROM users
       WHERE LOWER(username) = LOWER($1)`,
      [username.trim()]
    );
    return result.rows[0] ? mapUserWithPassword(result.rows[0]) : null;
  }

  async createUser(input: CreateUserInput): Promise<User> {
    const result = await this.pool.query<UserRow>(
      `INSERT INTO users (id, username, password_hash, display_name, home_crag, height_cm, ape_index_cm, avatar_color, bio)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING id, username, password_hash, display_name, home_crag, height_cm, ape_index_cm, avatar_color, bio, created_at`,
      [
        input.id,
        input.username,
        input.passwordHash,
        input.displayName,
        input.homeCrag,
        input.heightCm,
        input.apeIndexCm,
        input.avatarColor,
        input.bio,
      ]
    );
    return mapUser(result.rows[0]);
  }

  async listCrags(): Promise<Crag[]> {
    const result = await this.pool.query<CragRow>(
      `SELECT id, name, region, rock_type, approach_minutes, description
       FROM crags
       ORDER BY name ASC`
    );
    return result.rows.map(mapCrag);
  }

  async findCragById(id: string): Promise<Crag | null> {
    const result = await this.pool.query<CragRow>(
      `SELECT id, name, region, rock_type, approach_minutes, description
       FROM crags
       WHERE id = $1`,
      [id]
    );
    return result.rows[0] ? mapCrag(result.rows[0]) : null;
  }

  async listRoutes(filters?: RouteFilters): Promise<Route[]> {
    const cragId = filters?.cragId ?? null;
    const style = filters?.style ?? null;
    const searchPattern = filters?.search?.trim() ? `%${filters.search.trim()}%` : null;

    const result = await this.pool.query<RouteRow>(
      `${ROUTE_SELECT_SQL}
       WHERE ($1::text IS NULL OR r.crag_id = $1)
         AND ($2::text IS NULL OR r.style = $2)
         AND (
           $3::text IS NULL
           OR r.name ILIKE $3
           OR c.name ILIKE $3
           OR r.description ILIKE $3
           OR r.grade_pl ILIKE $3
           OR r.grade_fr ILIKE $3
           OR r.rock_type ILIKE $3
         )
       GROUP BY r.id, c.name
       ORDER BY r.created_at DESC`,
      [cragId, style, searchPattern]
    );
    return result.rows.map(mapRoute);
  }

  async findRouteById(id: string): Promise<Route | null> {
    const result = await this.pool.query<RouteRow>(
      `${ROUTE_SELECT_SQL}
       WHERE r.id = $1
       GROUP BY r.id, c.name`,
      [id]
    );
    return result.rows[0] ? mapRoute(result.rows[0]) : null;
  }

  async createRoute(input: CreateRouteInput): Promise<Route> {
    await this.pool.query(
      `INSERT INTO routes (
         id, crag_id, name, grade_pl, grade_fr, style,
         length_meters, bolts_count, rock_type, description, wall_preset, created_by
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
      [
        input.id,
        input.cragId,
        input.name,
        input.gradePl,
        input.gradeFr,
        input.style,
        input.lengthMeters,
        input.boltsCount,
        input.rockType,
        input.description,
        input.wallPreset,
        input.createdBy,
      ]
    );

    const created = await this.findRouteById(input.id);
    if (!created) {
      throw new Error('Failed to load newly created route');
    }
    return created;
  }

  async listAscents(filters?: AscentFilters): Promise<Ascent[]> {
    const userId = filters?.userId ?? null;
    const routeId = filters?.routeId ?? null;

    const result = await this.pool.query<AscentRow>(
      `${ASCENT_SELECT_SQL}
       WHERE ($1::text IS NULL OR a.user_id = $1)
         AND ($2::text IS NULL OR a.route_id = $2)
       ORDER BY a.climbed_at DESC, a.created_at DESC`,
      [userId, routeId]
    );
    return result.rows.map(mapAscent);
  }

  async findAscentById(id: string): Promise<Ascent | null> {
    const result = await this.pool.query<AscentRow>(
      `${ASCENT_SELECT_SQL}
       WHERE a.id = $1`,
      [id]
    );
    return result.rows[0] ? mapAscent(result.rows[0]) : null;
  }

  async createAscent(input: CreateAscentInput): Promise<Ascent> {
    await this.pool.query(
      `INSERT INTO ascents (
         id, route_id, user_id, style, attempts, climbed_at, perceived_grade, rating, notes
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        input.id,
        input.routeId,
        input.userId,
        input.style,
        input.attempts,
        input.climbedAt,
        input.perceivedGrade,
        input.rating,
        input.notes,
      ]
    );

    const created = await this.findAscentById(input.id);
    if (!created) {
      throw new Error('Failed to load newly created ascent');
    }
    return created;
  }

  async deleteAscent(id: string): Promise<boolean> {
    const result = await this.pool.query(`DELETE FROM ascents WHERE id = $1`, [id]);
    return (result.rowCount ?? 0) > 0;
  }

  async listBetasForRoute(routeId: string, viewerUserId?: string): Promise<BetaGuide[]> {
    const viewer = viewerUserId ?? null;

    const guidesResult = await this.pool.query<BetaGuideRow>(
      `SELECT
         bg.id,
         bg.route_id,
         bg.user_id,
         u.display_name AS user_display_name,
         u.height_cm AS user_height_cm,
         u.ape_index_cm AS user_ape_index_cm,
         bg.title,
         bg.summary,
         bg.key_tags,
         COUNT(DISTINCT bv.id)::int AS votes_count,
         COALESCE(BOOL_OR(bv.user_id = $2), FALSE) AS user_has_voted,
         COUNT(DISTINCT cm.id)::int AS comments_count,
         bg.created_at
       FROM beta_guides bg
       INNER JOIN users u ON u.id = bg.user_id
       LEFT JOIN beta_votes bv ON bv.beta_id = bg.id
       LEFT JOIN comments cm ON cm.beta_id = bg.id
       WHERE bg.route_id = $1
       GROUP BY bg.id, u.display_name, u.height_cm, u.ape_index_cm
       ORDER BY COUNT(DISTINCT bv.id) DESC, bg.created_at DESC`,
      [routeId, viewer]
    );

    if (guidesResult.rows.length === 0) {
      return [];
    }

    const betaIds = guidesResult.rows.map((row) => row.id);
    const stepsResult = await this.pool.query<BetaStepRow>(
      `SELECT beta_id, step_number, hold_x, hold_y, limb, hold_type, description
       FROM beta_steps
       WHERE beta_id = ANY($1::text[])
       ORDER BY beta_id ASC, step_number ASC`,
      [betaIds]
    );

    const stepsByBeta = new Map<string, BetaStep[]>();
    for (const stepRow of stepsResult.rows) {
      const list = stepsByBeta.get(stepRow.beta_id) ?? [];
      list.push(mapBetaStep(stepRow));
      stepsByBeta.set(stepRow.beta_id, list);
    }

    return guidesResult.rows.map((row) => ({
      id: row.id,
      routeId: row.route_id,
      userId: row.user_id,
      userDisplayName: row.user_display_name,
      userHeightCm: Number(row.user_height_cm ?? 175),
      userApeIndexCm: Number(row.user_ape_index_cm ?? 0),
      title: row.title,
      summary: row.summary,
      keyTags: row.key_tags ?? [],
      steps: stepsByBeta.get(row.id) ?? [],
      votesCount: Number(row.votes_count),
      userHasVoted: Boolean(row.user_has_voted),
      commentsCount: Number(row.comments_count),
      createdAt: toIsoString(row.created_at),
    }));
  }

  async findBetaById(betaId: string, viewerUserId?: string): Promise<BetaGuide | null> {
    const viewer = viewerUserId ?? null;

    const guideResult = await this.pool.query<BetaGuideRow>(
      `SELECT
         bg.id,
         bg.route_id,
         bg.user_id,
         u.display_name AS user_display_name,
         u.height_cm AS user_height_cm,
         u.ape_index_cm AS user_ape_index_cm,
         bg.title,
         bg.summary,
         bg.key_tags,
         COUNT(DISTINCT bv.id)::int AS votes_count,
         COALESCE(BOOL_OR(bv.user_id = $2), FALSE) AS user_has_voted,
         COUNT(DISTINCT cm.id)::int AS comments_count,
         bg.created_at
       FROM beta_guides bg
       INNER JOIN users u ON u.id = bg.user_id
       LEFT JOIN beta_votes bv ON bv.beta_id = bg.id
       LEFT JOIN comments cm ON cm.beta_id = bg.id
       WHERE bg.id = $1
       GROUP BY bg.id, u.display_name, u.height_cm, u.ape_index_cm`,
      [betaId, viewer]
    );

    const row = guideResult.rows[0];
    if (!row) {
      return null;
    }

    const stepsResult = await this.pool.query<BetaStepRow>(
      `SELECT beta_id, step_number, hold_x, hold_y, limb, hold_type, description
       FROM beta_steps
       WHERE beta_id = $1
       ORDER BY step_number ASC`,
      [betaId]
    );

    return {
      id: row.id,
      routeId: row.route_id,
      userId: row.user_id,
      userDisplayName: row.user_display_name,
      userHeightCm: Number(row.user_height_cm ?? 175),
      userApeIndexCm: Number(row.user_ape_index_cm ?? 0),
      title: row.title,
      summary: row.summary,
      keyTags: row.key_tags ?? [],
      steps: stepsResult.rows.map(mapBetaStep),
      votesCount: Number(row.votes_count),
      userHasVoted: Boolean(row.user_has_voted),
      commentsCount: Number(row.comments_count),
      createdAt: toIsoString(row.created_at),
    };
  }

  async createBetaGuide(input: CreateBetaGuideInput): Promise<BetaGuide> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(
        `INSERT INTO beta_guides (id, route_id, user_id, title, summary, key_tags)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [input.id, input.routeId, input.userId, input.title, input.summary, input.keyTags]
      );

      for (const step of input.steps) {
        const stepId = `step-${crypto.randomUUID()}`;
        await client.query(
          `INSERT INTO beta_steps (id, beta_id, step_number, hold_x, hold_y, limb, hold_type, description)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [
            stepId,
            input.id,
            step.stepNumber,
            step.holdX,
            step.holdY,
            step.limb,
            step.holdType,
            step.description,
          ]
        );
      }

      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }

    const created = await this.findBetaById(input.id, input.userId);
    if (!created) {
      throw new Error('Failed to load newly created beta guide');
    }
    return created;
  }

  async toggleBetaVote(betaId: string, userId: string): Promise<VoteToggleResult | null> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');

      const betaExists = await client.query(`SELECT id FROM beta_guides WHERE id = $1`, [betaId]);
      if (betaExists.rows.length === 0) {
        await client.query('ROLLBACK');
        return null;
      }

      const deleted = await client.query(
        `DELETE FROM beta_votes WHERE beta_id = $1 AND user_id = $2 RETURNING id`,
        [betaId, userId]
      );

      let userHasVoted: boolean;
      if ((deleted.rowCount ?? 0) > 0) {
        userHasVoted = false;
      } else {
        const voteId = `vote-${crypto.randomUUID()}`;
        await client.query(
          `INSERT INTO beta_votes (id, beta_id, user_id) VALUES ($1, $2, $3)`,
          [voteId, betaId, userId]
        );
        userHasVoted = true;
      }

      const countResult = await client.query<{ votes_count: number }>(
        `SELECT COUNT(*)::int AS votes_count FROM beta_votes WHERE beta_id = $1`,
        [betaId]
      );

      await client.query('COMMIT');

      return {
        betaId,
        votesCount: Number(countResult.rows[0]?.votes_count ?? 0),
        userHasVoted,
      };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async listCommentsForBeta(betaId: string): Promise<Comment[]> {
    const result = await this.pool.query<CommentRow>(
      `SELECT
         c.id,
         c.beta_id,
         c.user_id,
         u.display_name AS user_display_name,
         c.body,
         c.created_at
       FROM comments c
       INNER JOIN users u ON u.id = c.user_id
       WHERE c.beta_id = $1
       ORDER BY c.created_at ASC`,
      [betaId]
    );
    return result.rows.map(mapComment);
  }

  async createComment(input: CreateCommentInput): Promise<Comment> {
    await this.pool.query(
      `INSERT INTO comments (id, beta_id, user_id, body)
       VALUES ($1, $2, $3, $4)`,
      [input.id, input.betaId, input.userId, input.body]
    );

    const result = await this.pool.query<CommentRow>(
      `SELECT
         c.id,
         c.beta_id,
         c.user_id,
         u.display_name AS user_display_name,
         c.body,
         c.created_at
       FROM comments c
       INNER JOIN users u ON u.id = c.user_id
       WHERE c.id = $1`,
      [input.id]
    );
    return mapComment(result.rows[0]);
  }

  async listProjects(filters?: ProjectFilters): Promise<UserProject[]> {
    const userId = filters?.userId ?? null;
    const status = filters?.status ?? null;

    const result = await this.pool.query<ProjectRow>(
      `${PROJECT_SELECT_SQL}
       WHERE ($1::text IS NULL OR p.user_id = $1)
         AND ($2::text IS NULL OR p.status = $2)
       ORDER BY p.priority ASC, p.updated_at DESC`,
      [userId, status]
    );
    return result.rows.map(mapProject);
  }

  async findProjectById(id: string): Promise<UserProject | null> {
    const result = await this.pool.query<ProjectRow>(
      `${PROJECT_SELECT_SQL}
       WHERE p.id = $1`,
      [id]
    );
    return result.rows[0] ? mapProject(result.rows[0]) : null;
  }

  async findProjectByUserAndRoute(userId: string, routeId: string): Promise<UserProject | null> {
    const result = await this.pool.query<ProjectRow>(
      `${PROJECT_SELECT_SQL}
       WHERE p.user_id = $1 AND p.route_id = $2`,
      [userId, routeId]
    );
    return result.rows[0] ? mapProject(result.rows[0]) : null;
  }

  async createProject(input: CreateProjectInput): Promise<UserProject> {
    await this.pool.query(
      `INSERT INTO user_projects (
         id, user_id, route_id, status, priority, sessions_count, highpoint_note, target_date
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        input.id,
        input.userId,
        input.routeId,
        input.status,
        input.priority,
        input.sessionsCount,
        input.highpointNote,
        input.targetDate,
      ]
    );

    const created = await this.findProjectById(input.id);
    if (!created) {
      throw new Error('Failed to load newly created project');
    }
    return created;
  }

  async updateProject(id: string, input: UpdateProjectInput): Promise<UserProject | null> {
    const hasTargetDate = input.targetDate !== undefined;
    const result = await this.pool.query(
      `UPDATE user_projects
       SET
         status = COALESCE($2, status),
         priority = COALESCE($3, priority),
         sessions_count = COALESCE($4, sessions_count),
         highpoint_note = COALESCE($5, highpoint_note),
         target_date = CASE WHEN $6::boolean THEN $7::date ELSE target_date END,
         updated_at = NOW()
       WHERE id = $1`,
      [
        id,
        input.status ?? null,
        input.priority ?? null,
        input.sessionsCount ?? null,
        input.highpointNote ?? null,
        hasTargetDate,
        input.targetDate ?? null,
      ]
    );

    if ((result.rowCount ?? 0) === 0) {
      return null;
    }

    return this.findProjectById(id);
  }

  async deleteProject(id: string): Promise<boolean> {
    const result = await this.pool.query(`DELETE FROM user_projects WHERE id = $1`, [id]);
    return (result.rowCount ?? 0) > 0;
  }

  async listConditions(filters?: ConditionFilters): Promise<CragCondition[]> {
    const cragId = filters?.cragId ?? null;

    const result = await this.pool.query<ConditionRow>(
      `${CONDITION_SELECT_SQL}
       WHERE ($1::text IS NULL OR cc.crag_id = $1)
       ORDER BY cc.reported_at DESC`,
      [cragId]
    );
    return result.rows.map(mapCondition);
  }

  async createCondition(input: CreateConditionInput): Promise<CragCondition> {
    await this.pool.query(
      `INSERT INTO crag_conditions (
         id, crag_id, user_id, rock_status, friction, crowd_level, temperature_c, notes
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        input.id,
        input.cragId,
        input.userId,
        input.rockStatus,
        input.friction,
        input.crowdLevel,
        input.temperatureC,
        input.notes,
      ]
    );

    const result = await this.pool.query<ConditionRow>(
      `${CONDITION_SELECT_SQL}
       WHERE cc.id = $1`,
      [input.id]
    );
    if (!result.rows[0]) {
      throw new Error('Failed to load newly created crag condition');
    }
    return mapCondition(result.rows[0]);
  }

  async listTrips(filters?: TripFilters, viewerUserId?: string): Promise<ClimbingTrip[]> {
    const cragId = filters?.cragId ?? null;
    const style = filters?.style ?? null;
    const status = filters?.status ?? null;

    const tripsResult = await this.pool.query<TripRow>(
      `${TRIP_SELECT_SQL}
       WHERE ($1::text IS NULL OR t.crag_id = $1)
         AND ($2::text IS NULL OR t.style = $2)
         AND ($3::text IS NULL OR t.status = $3)
       ORDER BY t.trip_date ASC, t.meeting_time ASC`,
      [cragId, style, status]
    );

    if (tripsResult.rows.length === 0) {
      return [];
    }

    const tripIds = tripsResult.rows.map((row) => row.id);
    const participantsResult = await this.pool.query<TripParticipantRow>(
      `${TRIP_PARTICIPANT_SELECT_SQL}
       WHERE tp.trip_id = ANY($1::text[])
       ORDER BY CASE WHEN tp.role = 'host' THEN 0 ELSE 1 END, tp.joined_at ASC`,
      [tripIds]
    );

    const participantsByTrip = new Map<string, TripParticipant[]>();
    for (const row of participantsResult.rows) {
      const list = participantsByTrip.get(row.trip_id) ?? [];
      list.push(mapTripParticipant(row));
      participantsByTrip.set(row.trip_id, list);
    }

    return tripsResult.rows.map((row) =>
      mapTrip(row, participantsByTrip.get(row.id) ?? [], viewerUserId)
    );
  }

  async findTripById(id: string, viewerUserId?: string): Promise<ClimbingTrip | null> {
    const tripResult = await this.pool.query<TripRow>(
      `${TRIP_SELECT_SQL}
       WHERE t.id = $1`,
      [id]
    );
    const row = tripResult.rows[0];
    if (!row) {
      return null;
    }

    const participantsResult = await this.pool.query<TripParticipantRow>(
      `${TRIP_PARTICIPANT_SELECT_SQL}
       WHERE tp.trip_id = $1
       ORDER BY CASE WHEN tp.role = 'host' THEN 0 ELSE 1 END, tp.joined_at ASC`,
      [id]
    );

    return mapTrip(row, participantsResult.rows.map(mapTripParticipant), viewerUserId);
  }

  async createTrip(input: CreateTripInput): Promise<ClimbingTrip> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');

      await client.query(
        `INSERT INTO climbing_trips (
           id, crag_id, host_user_id, title, trip_date, meeting_time, departure_city,
           spots_total, min_grade_pl, max_grade_pl, style, gear_notes, description, status
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, 'open')`,
        [
          input.id,
          input.cragId,
          input.hostUserId,
          input.title,
          input.tripDate,
          input.meetingTime,
          input.departureCity,
          input.spotsTotal,
          input.minGradePl,
          input.maxGradePl,
          input.style,
          input.gearNotes,
          input.description,
        ]
      );

      const hostParticipantId = `tp-${crypto.randomUUID()}`;
      await client.query(
        `INSERT INTO trip_participants (id, trip_id, user_id, role, gear_bringing)
         VALUES ($1, $2, $3, 'host', $4)`,
        [hostParticipantId, input.id, input.hostUserId, input.hostGearBringing]
      );

      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }

    const created = await this.findTripById(input.id, input.hostUserId);
    if (!created) {
      throw new Error('Failed to load newly created climbing trip');
    }
    return created;
  }

  async joinTrip(tripId: string, userId: string, gearBringing: string): Promise<JoinTripResult> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');

      const tripResult = await client.query<{ id: string; spots_total: number; status: TripStatus }>(
        `SELECT id, spots_total, status FROM climbing_trips WHERE id = $1 FOR UPDATE`,
        [tripId]
      );
      const tripRow = tripResult.rows[0];
      if (!tripRow) {
        await client.query('ROLLBACK');
        return { outcome: 'not_found' };
      }

      const existingResult = await client.query(
        `SELECT id FROM trip_participants WHERE trip_id = $1 AND user_id = $2`,
        [tripId, userId]
      );
      if (existingResult.rows.length > 0) {
        await client.query('ROLLBACK');
        return { outcome: 'already_joined' };
      }

      const countResult = await client.query<{ taken: number }>(
        `SELECT COUNT(*)::int AS taken FROM trip_participants WHERE trip_id = $1`,
        [tripId]
      );
      const taken = Number(countResult.rows[0]?.taken ?? 0);

      if (tripRow.status !== 'open' || taken >= Number(tripRow.spots_total)) {
        await client.query('ROLLBACK');
        return { outcome: 'not_open_or_full' };
      }

      const participantId = `tp-${crypto.randomUUID()}`;
      await client.query(
        `INSERT INTO trip_participants (id, trip_id, user_id, role, gear_bringing)
         VALUES ($1, $2, $3, 'climber', $4)`,
        [participantId, tripId, userId, gearBringing]
      );

      if (taken + 1 >= Number(tripRow.spots_total)) {
        await client.query(`UPDATE climbing_trips SET status = 'full' WHERE id = $1`, [tripId]);
      }

      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }

    const updated = await this.findTripById(tripId, userId);
    if (!updated) {
      return { outcome: 'not_found' };
    }
    return { outcome: 'ok', trip: updated };
  }

  async leaveTrip(tripId: string, userId: string): Promise<LeaveTripResult> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');

      const tripResult = await client.query<{
        id: string;
        host_user_id: string;
        spots_total: number;
        status: TripStatus;
      }>(
        `SELECT id, host_user_id, spots_total, status FROM climbing_trips WHERE id = $1 FOR UPDATE`,
        [tripId]
      );
      const tripRow = tripResult.rows[0];
      if (!tripRow) {
        await client.query('ROLLBACK');
        return { outcome: 'not_found' };
      }

      if (tripRow.host_user_id === userId) {
        await client.query('ROLLBACK');
        return { outcome: 'host_cannot_leave' };
      }

      const deleted = await client.query(
        `DELETE FROM trip_participants WHERE trip_id = $1 AND user_id = $2 RETURNING id`,
        [tripId, userId]
      );
      if ((deleted.rowCount ?? 0) === 0) {
        await client.query('ROLLBACK');
        return { outcome: 'not_participant' };
      }

      const countResult = await client.query<{ taken: number }>(
        `SELECT COUNT(*)::int AS taken FROM trip_participants WHERE trip_id = $1`,
        [tripId]
      );
      const remaining = Number(countResult.rows[0]?.taken ?? 0);

      if (tripRow.status === 'full' && remaining < Number(tripRow.spots_total)) {
        await client.query(`UPDATE climbing_trips SET status = 'open' WHERE id = $1`, [tripId]);
      }

      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }

    const updated = await this.findTripById(tripId, userId);
    if (!updated) {
      return { outcome: 'not_found' };
    }
    return { outcome: 'ok', trip: updated };
  }

  async deleteTrip(id: string): Promise<boolean> {
    const result = await this.pool.query(`DELETE FROM climbing_trips WHERE id = $1`, [id]);
    return (result.rowCount ?? 0) > 0;
  }
}
