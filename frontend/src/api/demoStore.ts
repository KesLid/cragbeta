import type {
  Ascent,
  BetaGuide,
  ClimbingTrip,
  Comment,
  Crag,
  CragCondition,
  CreateAscentInput,
  CreateBetaInput,
  CreateConditionInput,
  CreateProjectInput,
  CreateRouteInput,
  CreateTripInput,
  ProjectPriority,
  ProjectStatus,
  RegisterUserInput,
  Route,
  RouteFilters,
  TripParticipant,
  TripStatus,
  TripStyle,
  UpdateProjectInput,
  User,
  UserProject,
  UserStats,
} from '../types';
import { buildUserStats, isGradeInRange } from '../utils/grades';
import { createInitialDemoDataset, type DemoDataset } from './demoSeed';

export const DEMO_STORAGE_KEY = 'cragbeta_demo_state_v1';

const AVATAR_PALETTE = ['#C85A32', '#2F5D50', '#2B5B84', '#8B5E34', '#6B4E71'];

function safeReadStorage(): DemoDataset | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<DemoDataset>;
    if (!parsed || !Array.isArray(parsed.routes) || !Array.isArray(parsed.users)) {
      return null;
    }
    const defaults = createInitialDemoDataset();
    return {
      ...defaults,
      ...parsed,
      projects: Array.isArray(parsed.projects) ? parsed.projects : defaults.projects,
      conditions: Array.isArray(parsed.conditions) ? parsed.conditions : defaults.conditions,
      trips: Array.isArray(parsed.trips) ? parsed.trips : defaults.trips,
    };
  } catch {
    return null;
  }
}

function safeWriteStorage(state: DemoDataset): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
    }
  } catch {
    // Ignore quota or privacy-mode storage errors
  }
}

function generateId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${random}`;
}

export class DemoStore {
  private state: DemoDataset;

  constructor() {
    this.state = safeReadStorage() ?? createInitialDemoDataset();
    safeWriteStorage(this.state);
  }

  private persist(): void {
    safeWriteStorage(this.state);
  }

  reset(): DemoDataset {
    this.state = createInitialDemoDataset();
    this.persist();
    return this.state;
  }

  getUsers(): User[] {
    return [...this.state.users];
  }

  getActiveUser(): User {
    const found = this.state.users.find((u) => u.id === this.state.activeUserId);
    return found ?? this.state.users[0];
  }

  setActiveUser(userId: string): User {
    const user = this.state.users.find((u) => u.id === userId);
    if (!user) {
      throw new Error('Nie znaleziono wskazanego profilu wspinacza.');
    }
    this.state.activeUserId = user.id;
    this.persist();
    return user;
  }

  registerUser(input: RegisterUserInput): User {
    const trimmedName = input.displayName.trim();
    const trimmedUsername = input.username.trim().toLowerCase();
    if (!trimmedName || !trimmedUsername) {
      throw new Error('Podaj nazwę użytkownika oraz imię lub pseudonim.');
    }
    if (this.state.users.some((u) => u.username.toLowerCase() === trimmedUsername)) {
      throw new Error('Wspinacz o tej nazwie użytkownika już istnieje.');
    }

    const newUser: User = {
      id: generateId('user'),
      username: trimmedUsername,
      displayName: trimmedName,
      homeCrag: input.homeCrag.trim() || 'Jura Krakowsko-Częstochowska',
      heightCm: Math.min(220, Math.max(130, Math.round(input.heightCm || 175))),
      apeIndexCm: Math.min(20, Math.max(-15, Math.round(input.apeIndexCm || 0))),
      avatarColor: AVATAR_PALETTE[this.state.users.length % AVATAR_PALETTE.length],
      bio: input.bio.trim() || 'Nowy profil wspinaczkowy w CragBeta.',
      createdAt: new Date().toISOString(),
    };

    this.state.users = [newUser, ...this.state.users];
    this.state.activeUserId = newUser.id;
    this.persist();
    return newUser;
  }

  getCrags(): Crag[] {
    return [...this.state.crags];
  }

  getRoutes(filters?: RouteFilters): Route[] {
    const activeUserId = this.getActiveUser().id;
    let list = this.state.routes.map((route) => this.enrichRoute(route, activeUserId));

    if (filters?.cragId && filters.cragId !== 'all') {
      list = list.filter((r) => r.cragId === filters.cragId);
    }
    if (filters?.style && filters.style !== 'all') {
      list = list.filter((r) => r.style === filters.style);
    }
    if (filters?.search && filters.search.trim()) {
      const q = filters.search.trim().toLowerCase();
      list = list.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.cragName.toLowerCase().includes(q) ||
          r.gradePl.toLowerCase().includes(q) ||
          r.gradeFr.toLowerCase().includes(q) ||
          r.description.toLowerCase().includes(q),
      );
    }
    if (filters?.minGrade || filters?.maxGrade) {
      list = list.filter((r) => isGradeInRange(r.gradePl, filters.minGrade, filters.maxGrade));
    }

    return list;
  }

  getRouteById(routeId: string): Route | null {
    const found = this.state.routes.find((r) => r.id === routeId);
    if (!found) return null;
    return this.enrichRoute(found, this.getActiveUser().id);
  }

  private enrichRoute(route: Route, _activeUserId: string): Route {
    const routeAscents = this.state.ascents.filter((a) => a.routeId === route.id);
    const routeBetas = this.state.betas.filter((b) => b.routeId === route.id);
    const avgRating =
      routeAscents.length > 0
        ? Number(
            (
              routeAscents.reduce((sum, item) => sum + item.rating, 0) / routeAscents.length
            ).toFixed(1),
          )
        : route.avgRating;

    return {
      ...route,
      avgRating,
      ascentsCount: Math.max(routeAscents.length, route.ascentsCount),
      betaCount: routeBetas.length,
    };
  }

  createRoute(input: CreateRouteInput): Route {
    const crag = this.state.crags.find((c) => c.id === input.cragId);
    if (!crag) {
      throw new Error('Wybierz poprawny rejon wspinaczkowy.');
    }
    if (!input.name.trim()) {
      throw new Error('Podaj nazwę drogi lub bouldera.');
    }

    const activeUser = this.getActiveUser();
    const newRoute: Route = {
      id: generateId('route'),
      cragId: crag.id,
      cragName: crag.name,
      name: input.name.trim(),
      gradePl: input.gradePl.trim(),
      gradeFr: input.gradeFr.trim(),
      style: input.style,
      lengthMeters: Math.max(2, Math.round(input.lengthMeters || 12)),
      boltsCount: input.style === 'sport' ? Math.max(0, Math.round(input.boltsCount || 5)) : 0,
      rockType: input.rockType.trim() || crag.rockType,
      description: input.description.trim(),
      avgRating: 0,
      ascentsCount: 0,
      betaCount: 0,
      wallPreset: input.wallPreset,
      createdBy: activeUser.id,
      createdAt: new Date().toISOString(),
    };

    this.state.routes = [newRoute, ...this.state.routes];
    this.persist();
    return newRoute;
  }

  getAscents(filters?: { userId?: string; routeId?: string }): Ascent[] {
    let list = [...this.state.ascents];
    if (filters?.userId) {
      list = list.filter((a) => a.userId === filters.userId);
    }
    if (filters?.routeId) {
      list = list.filter((a) => a.routeId === filters.routeId);
    }
    return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  createAscent(input: CreateAscentInput): Ascent {
    const route = this.state.routes.find((r) => r.id === input.routeId);
    if (!route) {
      throw new Error('Nie znaleziono wybranej drogi.');
    }
    const activeUser = this.getActiveUser();
    const ascent: Ascent = {
      id: generateId('ascent'),
      routeId: route.id,
      routeName: route.name,
      routeGradePl: route.gradePl,
      cragName: route.cragName,
      userId: activeUser.id,
      userDisplayName: activeUser.displayName,
      style: input.style,
      attempts: Math.max(1, Math.round(input.attempts || 1)),
      climbedAt: input.climbedAt || new Date().toISOString().slice(0, 10),
      perceivedGrade: input.perceivedGrade || route.gradePl,
      rating: Math.min(5, Math.max(1, Math.round(input.rating || 5))),
      notes: input.notes.trim(),
      createdAt: new Date().toISOString(),
    };

    this.state.ascents = [ascent, ...this.state.ascents];
    route.ascentsCount += 1;
    this.persist();
    return ascent;
  }

  deleteAscent(ascentId: string): void {
    const target = this.state.ascents.find((a) => a.id === ascentId);
    if (!target) return;
    const activeUser = this.getActiveUser();
    if (target.userId !== activeUser.id) {
      throw new Error('Możesz usuwać wyłącznie własne wpisy w dzienniku.');
    }
    this.state.ascents = this.state.ascents.filter((a) => a.id !== ascentId);
    const route = this.state.routes.find((r) => r.id === target.routeId);
    if (route && route.ascentsCount > 0) {
      route.ascentsCount -= 1;
    }
    this.persist();
  }

  getBetasForRoute(routeId: string): BetaGuide[] {
    const activeUserId = this.getActiveUser().id;
    return this.state.betas
      .filter((b) => b.routeId === routeId)
      .map((beta) => this.hydrateBeta(beta, activeUserId))
      .sort((a, b) => b.votesCount - a.votesCount || b.createdAt.localeCompare(a.createdAt));
  }

  getAllBetas(): BetaGuide[] {
    const activeUserId = this.getActiveUser().id;
    return this.state.betas
      .map((beta) => this.hydrateBeta(beta, activeUserId))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  private hydrateBeta(beta: BetaGuide, activeUserId: string): BetaGuide {
    const voters = this.state.votes[beta.id] ?? [];
    const commentsCount = this.state.comments.filter((c) => c.betaId === beta.id).length;
    return {
      ...beta,
      userHasVoted: voters.includes(activeUserId),
      commentsCount,
    };
  }

  createBeta(routeId: string, input: CreateBetaInput): BetaGuide {
    const route = this.state.routes.find((r) => r.id === routeId);
    if (!route) {
      throw new Error('Nie znaleziono drogi dla tej bety.');
    }
    if (!input.title.trim()) {
      throw new Error('Nadaj krótki tytuł swojej becie.');
    }
    if (!input.steps.length) {
      throw new Error('Dodaj przynajmniej jeden chwyt na schemacie ściany.');
    }

    const activeUser = this.getActiveUser();
    const betaId = generateId('beta');
    const normalizedSteps = input.steps.map((step, idx) => ({
      ...step,
      stepNumber: idx + 1,
      holdX: Math.min(96, Math.max(4, Math.round(step.holdX))),
      holdY: Math.min(96, Math.max(4, Math.round(step.holdY))),
    }));

    const newBeta: BetaGuide = {
      id: betaId,
      routeId,
      userId: activeUser.id,
      userDisplayName: activeUser.displayName,
      userHeightCm: activeUser.heightCm,
      userApeIndexCm: activeUser.apeIndexCm,
      title: input.title.trim(),
      summary: input.summary.trim(),
      keyTags: input.keyTags.map((t) => t.trim()).filter(Boolean),
      steps: normalizedSteps,
      votesCount: 1,
      userHasVoted: true,
      commentsCount: 0,
      createdAt: new Date().toISOString(),
    };

    this.state.betas = [newBeta, ...this.state.betas];
    this.state.votes[betaId] = [activeUser.id];
    route.betaCount += 1;
    this.persist();
    return this.hydrateBeta(newBeta, activeUser.id);
  }

  toggleBetaVote(betaId: string): BetaGuide {
    const beta = this.state.betas.find((b) => b.id === betaId);
    if (!beta) {
      throw new Error('Nie znaleziono wskazanej bety.');
    }
    const activeUserId = this.getActiveUser().id;
    const voters = new Set(this.state.votes[betaId] ?? []);
    if (voters.has(activeUserId)) {
      voters.delete(activeUserId);
      beta.votesCount = Math.max(0, beta.votesCount - 1);
    } else {
      voters.add(activeUserId);
      beta.votesCount += 1;
    }
    this.state.votes[betaId] = Array.from(voters);
    this.persist();
    return this.hydrateBeta(beta, activeUserId);
  }

  getComments(betaId: string): Comment[] {
    return this.state.comments
      .filter((c) => c.betaId === betaId)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  createComment(betaId: string, body: string): Comment {
    const beta = this.state.betas.find((b) => b.id === betaId);
    if (!beta) {
      throw new Error('Nie znaleziono wskazanej bety.');
    }
    const trimmed = body.trim();
    if (!trimmed) {
      throw new Error('Treść komentarza nie może być pusta.');
    }
    const activeUser = this.getActiveUser();
    const comment: Comment = {
      id: generateId('comment'),
      betaId,
      userId: activeUser.id,
      userDisplayName: activeUser.displayName,
      body: trimmed,
      createdAt: new Date().toISOString(),
    };
    this.state.comments = [...this.state.comments, comment];
    beta.commentsCount += 1;
    this.persist();
    return comment;
  }

  getUserStats(userId: string): UserStats {
    return buildUserStats(userId, this.state.ascents, this.state.routes);
  }

  getProjects(filters?: { userId?: string; status?: ProjectStatus }): UserProject[] {
    let list = [...this.state.projects];
    if (filters?.userId) {
      list = list.filter((p) => p.userId === filters.userId);
    }
    if (filters?.status) {
      list = list.filter((p) => p.status === filters.status);
    }
    return list.sort(
      (a, b) => a.priority - b.priority || b.updatedAt.localeCompare(a.updatedAt),
    );
  }

  createProject(input: CreateProjectInput): UserProject {
    const route = this.state.routes.find((r) => r.id === input.routeId);
    if (!route) {
      throw new Error('Nie znaleziono wskazanej drogi.');
    }
    const activeUser = this.getActiveUser();
    const duplicate = this.state.projects.find(
      (p) => p.userId === activeUser.id && p.routeId === route.id,
    );
    if (duplicate) {
      throw new Error('Ta droga znajduje się już na Twojej liście projektów.');
    }

    const now = new Date().toISOString();
    const project: UserProject = {
      id: generateId('proj'),
      userId: activeUser.id,
      routeId: route.id,
      routeName: route.name,
      routeGradePl: route.gradePl,
      routeGradeFr: route.gradeFr,
      cragId: route.cragId,
      cragName: route.cragName,
      status: input.status ?? 'planned',
      priority: (input.priority ?? 2) as ProjectPriority,
      sessionsCount: Math.max(0, Math.round(input.sessionsCount ?? 0)),
      highpointNote: (input.highpointNote ?? '').trim(),
      targetDate: input.targetDate ?? null,
      createdAt: now,
      updatedAt: now,
    };

    this.state.projects = [project, ...this.state.projects];
    this.persist();
    return project;
  }

  updateProject(projectId: string, patch: UpdateProjectInput): UserProject {
    const index = this.state.projects.findIndex((p) => p.id === projectId);
    if (index === -1) {
      throw new Error('Nie znaleziono wskazanego projektu.');
    }
    const existing = this.state.projects[index];
    const activeUser = this.getActiveUser();
    if (existing.userId !== activeUser.id) {
      throw new Error('Możesz edytować wyłącznie własne projekty.');
    }

    const updated: UserProject = {
      ...existing,
      status: patch.status ?? existing.status,
      priority: (patch.priority ?? existing.priority) as ProjectPriority,
      sessionsCount:
        patch.sessionsCount !== undefined
          ? Math.max(0, Math.round(patch.sessionsCount))
          : existing.sessionsCount,
      highpointNote:
        patch.highpointNote !== undefined
          ? patch.highpointNote.trim()
          : existing.highpointNote,
      targetDate:
        patch.targetDate !== undefined ? patch.targetDate : existing.targetDate,
      updatedAt: new Date().toISOString(),
    };

    this.state.projects = this.state.projects.map((p, idx) =>
      idx === index ? updated : p,
    );
    this.persist();
    return updated;
  }

  deleteProject(projectId: string): void {
    const target = this.state.projects.find((p) => p.id === projectId);
    if (!target) return;
    const activeUser = this.getActiveUser();
    if (target.userId !== activeUser.id) {
      throw new Error('Możesz usuwać wyłącznie własne projekty.');
    }
    this.state.projects = this.state.projects.filter((p) => p.id !== projectId);
    this.persist();
  }

  getConditions(cragId?: string): CragCondition[] {
    let list = [...this.state.conditions];
    if (cragId) {
      list = list.filter((c) => c.cragId === cragId);
    }
    return list.sort((a, b) => b.reportedAt.localeCompare(a.reportedAt));
  }

  createCondition(cragId: string, input: CreateConditionInput): CragCondition {
    const crag = this.state.crags.find((c) => c.id === cragId);
    if (!crag) {
      throw new Error('Nie znaleziono wybranego rejonu wspinaczkowego.');
    }
    const temp = Math.round(input.temperatureC);
    if (Number.isNaN(temp) || temp < -30 || temp > 50) {
      throw new Error('Temperatura musi mieścić się w przedziale od -30°C do 50°C.');
    }

    const activeUser = this.getActiveUser();
    const condition: CragCondition = {
      id: generateId('cond'),
      cragId: crag.id,
      cragName: crag.name,
      userId: activeUser.id,
      userDisplayName: activeUser.displayName,
      rockStatus: input.rockStatus,
      friction: input.friction,
      crowdLevel: input.crowdLevel,
      temperatureC: temp,
      notes: input.notes.trim(),
      reportedAt: new Date().toISOString(),
    };

    this.state.conditions = [condition, ...this.state.conditions];
    this.persist();
    return condition;
  }

  private hydrateTrip(trip: ClimbingTrip, activeUserId: string): ClimbingTrip {
    const participants = [...trip.participants];
    return {
      ...trip,
      participants,
      spotsTaken: participants.length,
      userJoined: participants.some((p) => p.userId === activeUserId),
    };
  }

  getTrips(filters?: {
    cragId?: string;
    style?: TripStyle | 'all';
    status?: TripStatus | 'all';
  }): ClimbingTrip[] {
    const activeUserId = this.getActiveUser().id;
    let list = this.state.trips.map((t) => this.hydrateTrip(t, activeUserId));
    if (filters?.cragId && filters.cragId !== 'all') {
      list = list.filter((t) => t.cragId === filters.cragId);
    }
    if (filters?.style && filters.style !== 'all') {
      list = list.filter((t) => t.style === filters.style);
    }
    if (filters?.status && filters.status !== 'all') {
      list = list.filter((t) => t.status === filters.status);
    }
    return list.sort((a, b) => a.tripDate.localeCompare(b.tripDate));
  }

  createTrip(input: CreateTripInput): ClimbingTrip {
    const crag = this.state.crags.find((c) => c.id === input.cragId);
    if (!crag) {
      throw new Error('Wybierz poprawny rejon wspinaczkowy.');
    }
    if (!input.title.trim()) {
      throw new Error('Podaj tytuł wypadu.');
    }
    if (!input.departureCity.trim()) {
      throw new Error('Podaj miasto wyjazdu.');
    }
    const spotsTotal = Math.round(input.spotsTotal);
    if (Number.isNaN(spotsTotal) || spotsTotal < 2 || spotsTotal > 12) {
      throw new Error('Liczba miejsc musi wynosić od 2 do 12.');
    }

    const activeUser = this.getActiveUser();
    const now = new Date().toISOString();
    const tripId = generateId('trip');

    const hostParticipant: TripParticipant = {
      id: generateId('tp'),
      tripId,
      userId: activeUser.id,
      userDisplayName: activeUser.displayName,
      role: 'host',
      gearBringing: (input.hostGearBringing ?? input.gearNotes ?? '').trim(),
      joinedAt: now,
    };

    const newTrip: ClimbingTrip = {
      id: tripId,
      cragId: crag.id,
      cragName: crag.name,
      hostUserId: activeUser.id,
      hostDisplayName: activeUser.displayName,
      title: input.title.trim(),
      tripDate: input.tripDate || new Date().toISOString().slice(0, 10),
      meetingTime: (input.meetingTime || '08:00').trim(),
      departureCity: input.departureCity.trim(),
      spotsTotal,
      spotsTaken: 1,
      minGradePl: input.minGradePl || 'V',
      maxGradePl: input.maxGradePl || 'VI.3',
      style: input.style,
      gearNotes: input.gearNotes.trim(),
      description: input.description.trim(),
      status: 'open',
      participants: [hostParticipant],
      userJoined: true,
      createdAt: now,
    };

    this.state.trips = [newTrip, ...this.state.trips];
    this.persist();
    return this.hydrateTrip(newTrip, activeUser.id);
  }

  joinTrip(tripId: string, gearBringing = ''): ClimbingTrip {
    const index = this.state.trips.findIndex((t) => t.id === tripId);
    if (index === -1) {
      throw new Error('Nie znaleziono wskazanego wypadu.');
    }
    const trip = this.state.trips[index];
    const activeUser = this.getActiveUser();

    if (trip.participants.some((p) => p.userId === activeUser.id)) {
      throw new Error('Jesteś już zapisany/a na ten wypad.');
    }
    if (trip.status !== 'open' || trip.participants.length >= trip.spotsTotal) {
      throw new Error('Brak wolnych miejsc lub wypad nie jest już otwarty.');
    }

    const participant: TripParticipant = {
      id: generateId('tp'),
      tripId: trip.id,
      userId: activeUser.id,
      userDisplayName: activeUser.displayName,
      role: 'climber',
      gearBringing: gearBringing.trim(),
      joinedAt: new Date().toISOString(),
    };

    const nextParticipants = [...trip.participants, participant];
    const nextStatus: TripStatus =
      nextParticipants.length >= trip.spotsTotal ? 'full' : trip.status;

    const updated: ClimbingTrip = {
      ...trip,
      participants: nextParticipants,
      spotsTaken: nextParticipants.length,
      status: nextStatus,
    };

    this.state.trips = this.state.trips.map((t, idx) => (idx === index ? updated : t));
    this.persist();
    return this.hydrateTrip(updated, activeUser.id);
  }

  leaveTrip(tripId: string): ClimbingTrip {
    const index = this.state.trips.findIndex((t) => t.id === tripId);
    if (index === -1) {
      throw new Error('Nie znaleziono wskazanego wypadu.');
    }
    const trip = this.state.trips[index];
    const activeUser = this.getActiveUser();

    if (trip.hostUserId === activeUser.id) {
      throw new Error('Organizator nie może wypisać się z własnego wypadu — możesz go usunąć.');
    }
    if (!trip.participants.some((p) => p.userId === activeUser.id)) {
      throw new Error('Nie jesteś uczestnikiem tego wypadu.');
    }

    const nextParticipants = trip.participants.filter((p) => p.userId !== activeUser.id);
    const nextStatus: TripStatus =
      trip.status === 'full' && nextParticipants.length < trip.spotsTotal
        ? 'open'
        : trip.status;

    const updated: ClimbingTrip = {
      ...trip,
      participants: nextParticipants,
      spotsTaken: nextParticipants.length,
      status: nextStatus,
    };

    this.state.trips = this.state.trips.map((t, idx) => (idx === index ? updated : t));
    this.persist();
    return this.hydrateTrip(updated, activeUser.id);
  }

  deleteTrip(tripId: string): void {
    const target = this.state.trips.find((t) => t.id === tripId);
    if (!target) return;
    const activeUser = this.getActiveUser();
    if (target.hostUserId !== activeUser.id) {
      throw new Error('Wyłącznie organizator może usunąć ten wypad.');
    }
    this.state.trips = this.state.trips.filter((t) => t.id !== tripId);
    this.persist();
  }
}

export const demoStore = new DemoStore();
