import {
  Ascent,
  AscentFilters,
  BetaGuide,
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
  JoinTripResult,
  LeaveTripResult,
  ProjectFilters,
  Route,
  RouteFilters,
  TripFilters,
  UpdateProjectInput,
  User,
  UserProject,
  UserWithPassword,
  VoteToggleResult,
} from '../types';

export interface CragBetaRepository {
  readonly storageKind: 'postgres' | 'memory';

  // Users
  findUserById(id: string): Promise<User | null>;
  findUserByUsername(username: string): Promise<UserWithPassword | null>;
  createUser(input: CreateUserInput): Promise<User>;

  // Crags
  listCrags(): Promise<Crag[]>;
  findCragById(id: string): Promise<Crag | null>;

  // Routes
  listRoutes(filters?: RouteFilters): Promise<Route[]>;
  findRouteById(id: string): Promise<Route | null>;
  createRoute(input: CreateRouteInput): Promise<Route>;

  // Ascents
  listAscents(filters?: AscentFilters): Promise<Ascent[]>;
  findAscentById(id: string): Promise<Ascent | null>;
  createAscent(input: CreateAscentInput): Promise<Ascent>;
  deleteAscent(id: string): Promise<boolean>;

  // Beta guides & votes
  listBetasForRoute(routeId: string, viewerUserId?: string): Promise<BetaGuide[]>;
  findBetaById(betaId: string, viewerUserId?: string): Promise<BetaGuide | null>;
  createBetaGuide(input: CreateBetaGuideInput): Promise<BetaGuide>;
  toggleBetaVote(betaId: string, userId: string): Promise<VoteToggleResult | null>;

  // Comments
  listCommentsForBeta(betaId: string): Promise<Comment[]>;
  createComment(input: CreateCommentInput): Promise<Comment>;

  // User Projects
  listProjects(filters?: ProjectFilters): Promise<UserProject[]>;
  findProjectById(id: string): Promise<UserProject | null>;
  findProjectByUserAndRoute(userId: string, routeId: string): Promise<UserProject | null>;
  createProject(input: CreateProjectInput): Promise<UserProject>;
  updateProject(id: string, input: UpdateProjectInput): Promise<UserProject | null>;
  deleteProject(id: string): Promise<boolean>;

  // Crag Conditions
  listConditions(filters?: ConditionFilters): Promise<CragCondition[]>;
  createCondition(input: CreateConditionInput): Promise<CragCondition>;

  // Climbing Trips & Partner Finder
  listTrips(filters?: TripFilters, viewerUserId?: string): Promise<ClimbingTrip[]>;
  findTripById(id: string, viewerUserId?: string): Promise<ClimbingTrip | null>;
  createTrip(input: CreateTripInput): Promise<ClimbingTrip>;
  joinTrip(tripId: string, userId: string, gearBringing: string): Promise<JoinTripResult>;
  leaveTrip(tripId: string, userId: string): Promise<LeaveTripResult>;
  deleteTrip(id: string): Promise<boolean>;
}
