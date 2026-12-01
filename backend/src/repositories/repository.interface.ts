import {
  Ascent,
  AscentFilters,
  BetaGuide,
  Comment,
  Crag,
  CreateAscentInput,
  CreateBetaGuideInput,
  CreateCommentInput,
  CreateRouteInput,
  CreateUserInput,
  Route,
  RouteFilters,
  User,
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
}
