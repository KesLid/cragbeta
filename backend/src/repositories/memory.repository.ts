import {
  Ascent,
  AscentFilters,
  BetaGuide,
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
  CreateUserInput,
  ProjectFilters,
  Route,
  RouteFilters,
  UpdateProjectInput,
  User,
  UserProject,
  UserWithPassword,
  VoteToggleResult,
} from '../types';
import { CragBetaRepository } from './repository.interface';
import {
  SEED_ASCENTS,
  SEED_BETAS,
  SEED_COMMENTS,
  SEED_CONDITIONS,
  SEED_CRAGS,
  SEED_PROJECTS,
  SEED_ROUTES,
  SEED_USERS,
  SEED_VOTES,
  SeedAscentRecord,
  SeedBetaRecord,
  SeedCommentRecord,
  SeedConditionRecord,
  SeedProjectRecord,
  SeedRouteRecord,
} from './seedData';

function toPublicUser(user: UserWithPassword): User {
  const { passwordHash: _passwordHash, ...publicUser } = user;
  return { ...publicUser };
}

export class MemoryRepository implements CragBetaRepository {
  public readonly storageKind = 'memory' as const;

  private users: Map<string, UserWithPassword>;
  private crags: Map<string, Crag>;
  private routes: Map<string, SeedRouteRecord>;
  private ascents: Map<string, SeedAscentRecord>;
  private betas: Map<string, SeedBetaRecord>;
  private betaVotes: Map<string, Set<string>>;
  private comments: Map<string, SeedCommentRecord>;
  private projects: Map<string, SeedProjectRecord>;
  private conditions: Map<string, SeedConditionRecord>;

  constructor(options?: { seed?: boolean }) {
    const shouldSeed = options?.seed ?? true;
    this.users = new Map();
    this.crags = new Map();
    this.routes = new Map();
    this.ascents = new Map();
    this.betas = new Map();
    this.betaVotes = new Map();
    this.comments = new Map();
    this.projects = new Map();
    this.conditions = new Map();

    if (shouldSeed) {
      this.loadSeedData();
    }
  }

  private loadSeedData(): void {
    for (const user of SEED_USERS) {
      this.users.set(user.id, { ...user });
    }
    for (const crag of SEED_CRAGS) {
      this.crags.set(crag.id, { ...crag });
    }
    for (const route of SEED_ROUTES) {
      this.routes.set(route.id, { ...route });
    }
    for (const ascent of SEED_ASCENTS) {
      this.ascents.set(ascent.id, { ...ascent });
    }
    for (const beta of SEED_BETAS) {
      this.betas.set(beta.id, {
        ...beta,
        keyTags: [...beta.keyTags],
        steps: beta.steps.map((step) => ({ ...step })),
      });
      this.betaVotes.set(beta.id, new Set());
    }
    for (const vote of SEED_VOTES) {
      const voters = this.betaVotes.get(vote.betaId) ?? new Set<string>();
      voters.add(vote.userId);
      this.betaVotes.set(vote.betaId, voters);
    }
    for (const comment of SEED_COMMENTS) {
      this.comments.set(comment.id, { ...comment });
    }
    for (const project of SEED_PROJECTS) {
      this.projects.set(project.id, { ...project });
    }
    for (const condition of SEED_CONDITIONS) {
      this.conditions.set(condition.id, { ...condition });
    }
  }

  private hydrateRoute(record: SeedRouteRecord): Route {
    const crag = this.crags.get(record.cragId);
    const routeAscents = Array.from(this.ascents.values()).filter(
      (ascent) => ascent.routeId === record.id
    );
    const betaCount = Array.from(this.betas.values()).filter(
      (beta) => beta.routeId === record.id
    ).length;

    const avgRating =
      routeAscents.length > 0
        ? Math.round(
            (routeAscents.reduce((sum, item) => sum + item.rating, 0) / routeAscents.length) * 10
          ) / 10
        : 0;

    return {
      ...record,
      cragName: crag?.name ?? 'Nieznany rejon',
      avgRating,
      ascentsCount: routeAscents.length,
      betaCount,
    };
  }

  private hydrateAscent(record: SeedAscentRecord): Ascent {
    const route = this.routes.get(record.routeId);
    const crag = route ? this.crags.get(route.cragId) : undefined;
    const user = this.users.get(record.userId);

    return {
      ...record,
      routeName: route?.name ?? 'Nieznana droga',
      routeGradePl: route?.gradePl ?? record.perceivedGrade,
      cragName: crag?.name ?? 'Nieznany rejon',
      userDisplayName: user?.displayName ?? 'Wspinacz',
    };
  }

  private hydrateBeta(record: SeedBetaRecord, viewerUserId?: string): BetaGuide {
    const author = this.users.get(record.userId);
    const voters = this.betaVotes.get(record.id) ?? new Set<string>();
    const commentsCount = Array.from(this.comments.values()).filter(
      (comment) => comment.betaId === record.id
    ).length;

    return {
      id: record.id,
      routeId: record.routeId,
      userId: record.userId,
      userDisplayName: author?.displayName ?? 'Wspinacz',
      userHeightCm: author?.heightCm ?? 175,
      userApeIndexCm: author?.apeIndexCm ?? 0,
      title: record.title,
      summary: record.summary,
      keyTags: [...record.keyTags],
      steps: record.steps
        .map((step) => ({ ...step }))
        .sort((a, b) => a.stepNumber - b.stepNumber),
      votesCount: voters.size,
      userHasVoted: viewerUserId ? voters.has(viewerUserId) : false,
      commentsCount,
      createdAt: record.createdAt,
    };
  }

  private hydrateComment(record: SeedCommentRecord): Comment {
    const author = this.users.get(record.userId);
    return {
      ...record,
      userDisplayName: author?.displayName ?? 'Wspinacz',
    };
  }

  private hydrateProject(record: SeedProjectRecord): UserProject {
    const route = this.routes.get(record.routeId);
    const crag = route ? this.crags.get(route.cragId) : undefined;
    return {
      ...record,
      routeName: route?.name ?? 'Nieznana droga',
      routeGradePl: route?.gradePl ?? 'VI',
      routeGradeFr: route?.gradeFr ?? '6a',
      cragId: route?.cragId ?? '',
      cragName: crag?.name ?? 'Nieznany rejon',
    };
  }

  private hydrateCondition(record: SeedConditionRecord): CragCondition {
    const crag = this.crags.get(record.cragId);
    const author = this.users.get(record.userId);
    return {
      ...record,
      cragName: crag?.name ?? 'Nieznany rejon',
      userDisplayName: author?.displayName ?? 'Wspinacz',
    };
  }

  async findUserById(id: string): Promise<User | null> {
    const user = this.users.get(id);
    return user ? toPublicUser(user) : null;
  }

  async findUserByUsername(username: string): Promise<UserWithPassword | null> {
    const normalized = username.trim().toLowerCase();
    for (const user of this.users.values()) {
      if (user.username.toLowerCase() === normalized) {
        return { ...user };
      }
    }
    return null;
  }

  async createUser(input: CreateUserInput): Promise<User> {
    const record: UserWithPassword = {
      ...input,
      createdAt: new Date().toISOString(),
    };
    this.users.set(record.id, record);
    return toPublicUser(record);
  }

  async listCrags(): Promise<Crag[]> {
    return Array.from(this.crags.values())
      .map((crag) => ({ ...crag }))
      .sort((a, b) => a.name.localeCompare(b.name, 'pl'));
  }

  async findCragById(id: string): Promise<Crag | null> {
    const crag = this.crags.get(id);
    return crag ? { ...crag } : null;
  }

  async listRoutes(filters?: RouteFilters): Promise<Route[]> {
    const search = filters?.search?.trim().toLowerCase();

    return Array.from(this.routes.values())
      .map((record) => this.hydrateRoute(record))
      .filter((route) => {
        if (filters?.cragId && route.cragId !== filters.cragId) {
          return false;
        }
        if (filters?.style && route.style !== filters.style) {
          return false;
        }
        if (search) {
          const haystack = [
            route.name,
            route.cragName,
            route.description,
            route.gradePl,
            route.gradeFr,
            route.rockType,
          ]
            .join(' ')
            .toLowerCase();
          if (!haystack.includes(search)) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async findRouteById(id: string): Promise<Route | null> {
    const record = this.routes.get(id);
    return record ? this.hydrateRoute(record) : null;
  }

  async createRoute(input: CreateRouteInput): Promise<Route> {
    const record: SeedRouteRecord = {
      ...input,
      createdAt: new Date().toISOString(),
    };
    this.routes.set(record.id, record);
    return this.hydrateRoute(record);
  }

  async listAscents(filters?: AscentFilters): Promise<Ascent[]> {
    return Array.from(this.ascents.values())
      .filter((ascent) => {
        if (filters?.userId && ascent.userId !== filters.userId) {
          return false;
        }
        if (filters?.routeId && ascent.routeId !== filters.routeId) {
          return false;
        }
        return true;
      })
      .map((record) => this.hydrateAscent(record))
      .sort((a, b) => {
        const dateDiff = b.climbedAt.localeCompare(a.climbedAt);
        return dateDiff !== 0 ? dateDiff : b.createdAt.localeCompare(a.createdAt);
      });
  }

  async findAscentById(id: string): Promise<Ascent | null> {
    const record = this.ascents.get(id);
    return record ? this.hydrateAscent(record) : null;
  }

  async createAscent(input: CreateAscentInput): Promise<Ascent> {
    const record: SeedAscentRecord = {
      ...input,
      createdAt: new Date().toISOString(),
    };
    this.ascents.set(record.id, record);
    return this.hydrateAscent(record);
  }

  async deleteAscent(id: string): Promise<boolean> {
    return this.ascents.delete(id);
  }

  async listBetasForRoute(routeId: string, viewerUserId?: string): Promise<BetaGuide[]> {
    return Array.from(this.betas.values())
      .filter((beta) => beta.routeId === routeId)
      .map((record) => this.hydrateBeta(record, viewerUserId))
      .sort((a, b) => {
        if (b.votesCount !== a.votesCount) {
          return b.votesCount - a.votesCount;
        }
        return b.createdAt.localeCompare(a.createdAt);
      });
  }

  async findBetaById(betaId: string, viewerUserId?: string): Promise<BetaGuide | null> {
    const record = this.betas.get(betaId);
    return record ? this.hydrateBeta(record, viewerUserId) : null;
  }

  async createBetaGuide(input: CreateBetaGuideInput): Promise<BetaGuide> {
    const record: SeedBetaRecord = {
      id: input.id,
      routeId: input.routeId,
      userId: input.userId,
      title: input.title,
      summary: input.summary,
      keyTags: [...input.keyTags],
      steps: input.steps.map((step) => ({ ...step })),
      createdAt: new Date().toISOString(),
    };
    this.betas.set(record.id, record);
    this.betaVotes.set(record.id, new Set());
    return this.hydrateBeta(record, input.userId);
  }

  async toggleBetaVote(betaId: string, userId: string): Promise<VoteToggleResult | null> {
    if (!this.betas.has(betaId)) {
      return null;
    }

    const voters = this.betaVotes.get(betaId) ?? new Set<string>();
    let userHasVoted: boolean;
    if (voters.has(userId)) {
      voters.delete(userId);
      userHasVoted = false;
    } else {
      voters.add(userId);
      userHasVoted = true;
    }
    this.betaVotes.set(betaId, voters);

    return {
      betaId,
      votesCount: voters.size,
      userHasVoted,
    };
  }

  async listCommentsForBeta(betaId: string): Promise<Comment[]> {
    return Array.from(this.comments.values())
      .filter((comment) => comment.betaId === betaId)
      .map((record) => this.hydrateComment(record))
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  async createComment(input: CreateCommentInput): Promise<Comment> {
    const record: SeedCommentRecord = {
      ...input,
      createdAt: new Date().toISOString(),
    };
    this.comments.set(record.id, record);
    return this.hydrateComment(record);
  }

  async listProjects(filters?: ProjectFilters): Promise<UserProject[]> {
    return Array.from(this.projects.values())
      .filter((project) => {
        if (filters?.userId && project.userId !== filters.userId) {
          return false;
        }
        if (filters?.status && project.status !== filters.status) {
          return false;
        }
        return true;
      })
      .map((record) => this.hydrateProject(record))
      .sort((a, b) => {
        if (a.priority !== b.priority) {
          return a.priority - b.priority;
        }
        return b.updatedAt.localeCompare(a.updatedAt);
      });
  }

  async findProjectById(id: string): Promise<UserProject | null> {
    const record = this.projects.get(id);
    return record ? this.hydrateProject(record) : null;
  }

  async findProjectByUserAndRoute(userId: string, routeId: string): Promise<UserProject | null> {
    for (const record of this.projects.values()) {
      if (record.userId === userId && record.routeId === routeId) {
        return this.hydrateProject(record);
      }
    }
    return null;
  }

  async createProject(input: CreateProjectInput): Promise<UserProject> {
    const now = new Date().toISOString();
    const record: SeedProjectRecord = {
      ...input,
      createdAt: now,
      updatedAt: now,
    };
    this.projects.set(record.id, record);
    return this.hydrateProject(record);
  }

  async updateProject(id: string, input: UpdateProjectInput): Promise<UserProject | null> {
    const existing = this.projects.get(id);
    if (!existing) {
      return null;
    }

    const updated: SeedProjectRecord = {
      ...existing,
      status: input.status !== undefined ? input.status : existing.status,
      priority: input.priority !== undefined ? input.priority : existing.priority,
      sessionsCount:
        input.sessionsCount !== undefined ? input.sessionsCount : existing.sessionsCount,
      highpointNote:
        input.highpointNote !== undefined ? input.highpointNote : existing.highpointNote,
      targetDate: input.targetDate !== undefined ? input.targetDate : existing.targetDate,
      updatedAt: new Date().toISOString(),
    };

    this.projects.set(id, updated);
    return this.hydrateProject(updated);
  }

  async deleteProject(id: string): Promise<boolean> {
    return this.projects.delete(id);
  }

  async listConditions(filters?: ConditionFilters): Promise<CragCondition[]> {
    return Array.from(this.conditions.values())
      .filter((condition) => {
        if (filters?.cragId && condition.cragId !== filters.cragId) {
          return false;
        }
        return true;
      })
      .map((record) => this.hydrateCondition(record))
      .sort((a, b) => b.reportedAt.localeCompare(a.reportedAt));
  }

  async createCondition(input: CreateConditionInput): Promise<CragCondition> {
    const record: SeedConditionRecord = {
      ...input,
      reportedAt: new Date().toISOString(),
    };
    this.conditions.set(record.id, record);
    return this.hydrateCondition(record);
  }
}
