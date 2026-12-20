export type RouteStyle = 'sport' | 'boulder' | 'trad';

export type AscentStyle = 'OS' | 'Flash' | 'RP' | 'PP' | 'TR';

export type LimbType = 'LH' | 'RH' | 'LF' | 'RF' | 'BODY';

export type HoldType =
  | 'krawądka'
  | 'oblak'
  | 'dziurka'
  | 'klamka'
  | 'ścisk'
  | 'stopień'
  | 'odciąg'
  | 'rysa';

export type WallPreset =
  | 'limestone_slab'
  | 'limestone_overhang'
  | 'granite_crack'
  | 'sandstone_boulder';

export interface User {
  id: string;
  username: string;
  displayName: string;
  homeCrag: string;
  heightCm: number;
  apeIndexCm: number;
  avatarColor: string;
  bio: string;
  createdAt: string;
}

export interface Crag {
  id: string;
  name: string;
  region: string;
  rockType: string;
  approachMinutes: number;
  description: string;
}

export interface Route {
  id: string;
  cragId: string;
  cragName: string;
  name: string;
  gradePl: string;
  gradeFr: string;
  style: RouteStyle;
  lengthMeters: number;
  boltsCount: number;
  rockType: string;
  description: string;
  avgRating: number;
  ascentsCount: number;
  betaCount: number;
  wallPreset: WallPreset | string;
  createdBy: string;
  createdAt: string;
}

export interface Ascent {
  id: string;
  routeId: string;
  routeName: string;
  routeGradePl: string;
  cragName: string;
  userId: string;
  userDisplayName: string;
  style: AscentStyle;
  attempts: number;
  climbedAt: string;
  perceivedGrade: string;
  rating: number;
  notes: string;
  createdAt: string;
}

export interface BetaStep {
  stepNumber: number;
  holdX: number;
  holdY: number;
  limb: LimbType;
  holdType: string;
  description: string;
}

export interface BetaGuide {
  id: string;
  routeId: string;
  userId: string;
  userDisplayName: string;
  userHeightCm: number;
  userApeIndexCm: number;
  title: string;
  summary: string;
  keyTags: string[];
  steps: BetaStep[];
  votesCount: number;
  userHasVoted: boolean;
  commentsCount: number;
  createdAt: string;
}

export interface Comment {
  id: string;
  betaId: string;
  userId: string;
  userDisplayName: string;
  body: string;
  createdAt: string;
}

export interface GradePyramidRow {
  gradePl: string;
  rank: number;
  count: number;
  styles: Partial<Record<AscentStyle, number>>;
}

export interface UserStats {
  userId: string;
  totalAscents: number;
  totalMeters: number;
  hardestRoute: {
    routeId: string;
    routeName: string;
    gradePl: string;
    style: AscentStyle;
  } | null;
  styleBreakdown: Record<AscentStyle, number>;
  pyramid: GradePyramidRow[];
}

export interface CreateRouteInput {
  cragId: string;
  name: string;
  gradePl: string;
  gradeFr: string;
  style: RouteStyle;
  lengthMeters: number;
  boltsCount: number;
  rockType: string;
  description: string;
  wallPreset: WallPreset;
}

export interface CreateAscentInput {
  routeId: string;
  style: AscentStyle;
  attempts: number;
  climbedAt: string;
  perceivedGrade: string;
  rating: number;
  notes: string;
}

export interface CreateBetaInput {
  title: string;
  summary: string;
  keyTags: string[];
  steps: BetaStep[];
}

export interface RegisterUserInput {
  username: string;
  password?: string;
  displayName: string;
  homeCrag: string;
  heightCm: number;
  apeIndexCm: number;
  bio: string;
}

export interface RouteFilters {
  cragId?: string;
  style?: RouteStyle | 'all';
  search?: string;
  minGrade?: string;
  maxGrade?: string;
}

export type AppView =
  | 'explore'
  | 'route'
  | 'projects'
  | 'conditions'
  | 'trips'
  | 'logbook'
  | 'community';

export type ProjectStatus = 'planned' | 'working' | 'close' | 'sent';

export type ProjectPriority = 1 | 2 | 3;

export interface UserProject {
  id: string;
  userId: string;
  routeId: string;
  routeName: string;
  routeGradePl: string;
  routeGradeFr: string;
  cragId: string;
  cragName: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  sessionsCount: number;
  highpointNote: string;
  targetDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProjectInput {
  routeId: string;
  status?: ProjectStatus;
  priority?: ProjectPriority;
  sessionsCount?: number;
  highpointNote?: string;
  targetDate?: string | null;
}

export interface UpdateProjectInput {
  status?: ProjectStatus;
  priority?: ProjectPriority;
  sessionsCount?: number;
  highpointNote?: string;
  targetDate?: string | null;
}

export type RockStatus = 'dry' | 'damp' | 'wet' | 'icy';

export type FrictionLevel = 'great' | 'good' | 'poor';

export type CrowdLevel = 'quiet' | 'moderate' | 'busy';

export interface CragCondition {
  id: string;
  cragId: string;
  cragName: string;
  userId: string;
  userDisplayName: string;
  rockStatus: RockStatus;
  friction: FrictionLevel;
  crowdLevel: CrowdLevel;
  temperatureC: number;
  notes: string;
  reportedAt: string;
}

export interface CreateConditionInput {
  rockStatus: RockStatus;
  friction: FrictionLevel;
  crowdLevel: CrowdLevel;
  temperatureC: number;
  notes: string;
}

export type TripStyle = 'sport' | 'boulder' | 'trad' | 'mixed';

export type TripStatus = 'open' | 'full' | 'completed' | 'cancelled';

export type TripParticipantRole = 'host' | 'climber';

export interface TripParticipant {
  id: string;
  tripId: string;
  userId: string;
  userDisplayName: string;
  role: TripParticipantRole;
  gearBringing: string;
  joinedAt: string;
}

export interface ClimbingTrip {
  id: string;
  cragId: string;
  cragName: string;
  hostUserId: string;
  hostDisplayName: string;
  title: string;
  tripDate: string;
  meetingTime: string;
  departureCity: string;
  spotsTotal: number;
  spotsTaken: number;
  minGradePl: string;
  maxGradePl: string;
  style: TripStyle;
  gearNotes: string;
  description: string;
  status: TripStatus;
  participants: TripParticipant[];
  userJoined?: boolean;
  createdAt: string;
}

export interface CreateTripInput {
  cragId: string;
  title: string;
  tripDate: string;
  meetingTime: string;
  departureCity: string;
  spotsTotal: number;
  minGradePl: string;
  maxGradePl: string;
  style: TripStyle;
  gearNotes: string;
  description: string;
  hostGearBringing?: string;
}
