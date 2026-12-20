export type RouteStyle = 'sport' | 'boulder' | 'trad';

export type AscentStyle = 'OS' | 'Flash' | 'RP' | 'PP' | 'TR';

export type Limb = 'LH' | 'RH' | 'LF' | 'RF' | 'BODY';

export type ProjectStatus = 'planned' | 'working' | 'close' | 'sent';

export type ProjectPriority = 1 | 2 | 3;

export type RockStatus = 'dry' | 'damp' | 'wet' | 'icy';

export type FrictionLevel = 'great' | 'good' | 'poor';

export type CrowdLevel = 'quiet' | 'moderate' | 'busy';

export type TripStyle = 'sport' | 'boulder' | 'trad' | 'mixed';

export type TripStatus = 'open' | 'full' | 'completed' | 'cancelled';

export type TripParticipantRole = 'host' | 'climber';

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

export interface UserWithPassword extends User {
  passwordHash: string;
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
  wallPreset: string;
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
  limb: Limb;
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

export interface RouteFilters {
  cragId?: string;
  style?: RouteStyle;
  search?: string;
}

export interface AscentFilters {
  userId?: string;
  routeId?: string;
}

export interface CreateUserInput {
  id: string;
  username: string;
  passwordHash: string;
  displayName: string;
  homeCrag: string;
  heightCm: number;
  apeIndexCm: number;
  avatarColor: string;
  bio: string;
}

export interface CreateRouteInput {
  id: string;
  cragId: string;
  name: string;
  gradePl: string;
  gradeFr: string;
  style: RouteStyle;
  lengthMeters: number;
  boltsCount: number;
  rockType: string;
  description: string;
  wallPreset: string;
  createdBy: string;
}

export interface CreateAscentInput {
  id: string;
  routeId: string;
  userId: string;
  style: AscentStyle;
  attempts: number;
  climbedAt: string;
  perceivedGrade: string;
  rating: number;
  notes: string;
}

export interface CreateBetaGuideInput {
  id: string;
  routeId: string;
  userId: string;
  title: string;
  summary: string;
  keyTags: string[];
  steps: BetaStep[];
}

export interface CreateCommentInput {
  id: string;
  betaId: string;
  userId: string;
  body: string;
}

export interface VoteToggleResult {
  betaId: string;
  votesCount: number;
  userHasVoted: boolean;
}

export interface GradePyramidRow {
  gradePl: string;
  rank: number;
  count: number;
  styles: Partial<Record<AscentStyle, number>>;
}

export interface HardestRouteSummary {
  routeId: string;
  routeName: string;
  gradePl: string;
  cragName: string;
  style: AscentStyle;
  climbedAt: string;
}

export interface UserStats {
  userId: string;
  totalAscents: number;
  totalMeters: number;
  uniqueRoutes: number;
  hardestRoute: HardestRouteSummary | null;
  styleBreakdown: Record<AscentStyle, number>;
  pyramid: GradePyramidRow[];
}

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

export interface ProjectFilters {
  userId?: string;
  status?: ProjectStatus;
}

export interface CreateProjectInput {
  id: string;
  userId: string;
  routeId: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  sessionsCount: number;
  highpointNote: string;
  targetDate: string | null;
}

export interface UpdateProjectInput {
  status?: ProjectStatus;
  priority?: ProjectPriority;
  sessionsCount?: number;
  highpointNote?: string;
  targetDate?: string | null;
}

export interface ConditionFilters {
  cragId?: string;
}

export interface CreateConditionInput {
  id: string;
  cragId: string;
  userId: string;
  rockStatus: RockStatus;
  friction: FrictionLevel;
  crowdLevel: CrowdLevel;
  temperatureC: number;
  notes: string;
}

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
  userJoined: boolean;
  createdAt: string;
}

export interface TripFilters {
  cragId?: string;
  style?: TripStyle;
  status?: TripStatus;
}

export interface CreateTripInput {
  id: string;
  cragId: string;
  hostUserId: string;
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
  hostGearBringing: string;
}

export type JoinTripResult =
  | { outcome: 'ok'; trip: ClimbingTrip }
  | { outcome: 'not_found' }
  | { outcome: 'already_joined' }
  | { outcome: 'not_open_or_full' };

export type LeaveTripResult =
  | { outcome: 'ok'; trip: ClimbingTrip }
  | { outcome: 'not_found' }
  | { outcome: 'host_cannot_leave' }
  | { outcome: 'not_participant' };
