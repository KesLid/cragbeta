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
  ProjectStatus,
  RegisterUserInput,
  Route,
  RouteFilters,
  TripStatus,
  TripStyle,
  UpdateProjectInput,
  User,
  UserProject,
  UserStats,
} from '../types';
import { isGradeInRange } from '../utils/grades';
import { demoStore } from './demoStore';

const TOKEN_STORAGE_KEY = 'cragbeta_auth_token';

export function normalizeApiBaseUrl(configured?: string): string {
  if (typeof configured === 'string' && configured.trim().length > 0) {
    return configured
      .trim()
      .replace(/\/+$/, '')
      .replace(/\/api$/i, '');
  }
  return '';
}

function getApiBaseUrl(): string {
  return normalizeApiBaseUrl(import.meta.env.VITE_API_URL);
}

export function isLiveDemoMode(): boolean {
  return getApiBaseUrl() === '';
}

function getAuthToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

function setAuthToken(token: string | null): void {
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage restriction
  }
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const base = getApiBaseUrl();
  const token = getAuthToken();
  const headers = new Headers(init?.headers ?? {});
  headers.set('Content-Type', 'application/json');
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${base}${path}`, {
    ...init,
    headers,
  });

  if (!response.ok) {
    let message = `Błąd serwera (${response.status})`;
    try {
      const errBody = (await response.json()) as { error?: string; message?: string };
      message = errBody.error || errBody.message || message;
    } catch {
      // Keep default status message
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export const apiClient = {
  isDemoMode: isLiveDemoMode,

  async getCrags(): Promise<Crag[]> {
    if (isLiveDemoMode()) {
      return demoStore.getCrags();
    }
    return apiFetch<Crag[]>('/api/crags');
  },

  async getRoutes(filters?: RouteFilters): Promise<Route[]> {
    if (isLiveDemoMode()) {
      return demoStore.getRoutes(filters);
    }
    const params = new URLSearchParams();
    if (filters?.cragId && filters.cragId !== 'all') params.set('cragId', filters.cragId);
    if (filters?.style && filters.style !== 'all') params.set('style', filters.style);
    if (filters?.search?.trim()) params.set('search', filters.search.trim());
    const qs = params.toString();
    const routes = await apiFetch<Route[]>(`/api/routes${qs ? `?${qs}` : ''}`);
    if (filters?.minGrade || filters?.maxGrade) {
      return routes.filter((r) => isGradeInRange(r.gradePl, filters.minGrade, filters.maxGrade));
    }
    return routes;
  },

  async getRouteById(routeId: string): Promise<Route | null> {
    if (isLiveDemoMode()) {
      return demoStore.getRouteById(routeId);
    }
    return apiFetch<Route>(`/api/routes/${encodeURIComponent(routeId)}`);
  },

  async createRoute(input: CreateRouteInput): Promise<Route> {
    if (isLiveDemoMode()) {
      return demoStore.createRoute(input);
    }
    return apiFetch<Route>('/api/routes', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  async getAscents(filters?: { userId?: string; routeId?: string }): Promise<Ascent[]> {
    if (isLiveDemoMode()) {
      return demoStore.getAscents(filters);
    }
    const params = new URLSearchParams();
    if (filters?.userId) params.set('userId', filters.userId);
    if (filters?.routeId) params.set('routeId', filters.routeId);
    const qs = params.toString();
    return apiFetch<Ascent[]>(`/api/ascents${qs ? `?${qs}` : ''}`);
  },

  async createAscent(input: CreateAscentInput): Promise<Ascent> {
    if (isLiveDemoMode()) {
      return demoStore.createAscent(input);
    }
    return apiFetch<Ascent>('/api/ascents', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  async deleteAscent(ascentId: string): Promise<void> {
    if (isLiveDemoMode()) {
      demoStore.deleteAscent(ascentId);
      return;
    }
    await apiFetch<void>(`/api/ascents/${encodeURIComponent(ascentId)}`, {
      method: 'DELETE',
    });
  },

  async getBetasForRoute(routeId: string): Promise<BetaGuide[]> {
    if (isLiveDemoMode()) {
      return demoStore.getBetasForRoute(routeId);
    }
    return apiFetch<BetaGuide[]>(`/api/routes/${encodeURIComponent(routeId)}/betas`);
  },

  async getAllRecentBetas(routes: Route[]): Promise<BetaGuide[]> {
    if (isLiveDemoMode()) {
      return demoStore.getAllBetas();
    }
    const batches = await Promise.all(
      routes.slice(0, 6).map((route) => this.getBetasForRoute(route.id).catch(() => [])),
    );
    return batches
      .flat()
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async createBeta(routeId: string, input: CreateBetaInput): Promise<BetaGuide> {
    if (isLiveDemoMode()) {
      return demoStore.createBeta(routeId, input);
    }
    return apiFetch<BetaGuide>(`/api/routes/${encodeURIComponent(routeId)}/betas`, {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  async toggleBetaVote(betaId: string): Promise<BetaGuide> {
    if (isLiveDemoMode()) {
      return demoStore.toggleBetaVote(betaId);
    }
    return apiFetch<BetaGuide>(`/api/betas/${encodeURIComponent(betaId)}/vote`, {
      method: 'POST',
    });
  },

  async getComments(betaId: string): Promise<Comment[]> {
    if (isLiveDemoMode()) {
      return demoStore.getComments(betaId);
    }
    return apiFetch<Comment[]>(`/api/betas/${encodeURIComponent(betaId)}/comments`);
  },

  async createComment(betaId: string, body: string): Promise<Comment> {
    if (isLiveDemoMode()) {
      return demoStore.createComment(betaId, body);
    }
    return apiFetch<Comment>(`/api/betas/${encodeURIComponent(betaId)}/comments`, {
      method: 'POST',
      body: JSON.stringify({ body }),
    });
  },

  async getUserStats(userId: string): Promise<UserStats> {
    if (isLiveDemoMode()) {
      return demoStore.getUserStats(userId);
    }
    return apiFetch<UserStats>(`/api/stats/user/${encodeURIComponent(userId)}`);
  },

  async getProjects(filters?: { userId?: string; status?: ProjectStatus }): Promise<UserProject[]> {
    if (isLiveDemoMode()) {
      return demoStore.getProjects(filters);
    }
    const params = new URLSearchParams();
    if (filters?.userId) params.set('userId', filters.userId);
    if (filters?.status) params.set('status', filters.status);
    const qs = params.toString();
    return apiFetch<UserProject[]>(`/api/projects${qs ? `?${qs}` : ''}`);
  },

  async createProject(input: CreateProjectInput): Promise<UserProject> {
    if (isLiveDemoMode()) {
      return demoStore.createProject(input);
    }
    return apiFetch<UserProject>('/api/projects', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  async updateProject(projectId: string, patch: UpdateProjectInput): Promise<UserProject> {
    if (isLiveDemoMode()) {
      return demoStore.updateProject(projectId, patch);
    }
    return apiFetch<UserProject>(`/api/projects/${encodeURIComponent(projectId)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
  },

  async deleteProject(projectId: string): Promise<void> {
    if (isLiveDemoMode()) {
      demoStore.deleteProject(projectId);
      return;
    }
    await apiFetch<void>(`/api/projects/${encodeURIComponent(projectId)}`, {
      method: 'DELETE',
    });
  },

  async getConditions(cragId?: string): Promise<CragCondition[]> {
    if (isLiveDemoMode()) {
      return demoStore.getConditions(cragId);
    }
    if (cragId) {
      return apiFetch<CragCondition[]>(`/api/crags/${encodeURIComponent(cragId)}/conditions`);
    }
    return apiFetch<CragCondition[]>('/api/conditions');
  },

  async createCondition(cragId: string, input: CreateConditionInput): Promise<CragCondition> {
    if (isLiveDemoMode()) {
      return demoStore.createCondition(cragId, input);
    }
    return apiFetch<CragCondition>(`/api/crags/${encodeURIComponent(cragId)}/conditions`, {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  async getTrips(filters?: {
    cragId?: string;
    style?: TripStyle | 'all';
    status?: TripStatus | 'all';
  }): Promise<ClimbingTrip[]> {
    if (isLiveDemoMode()) {
      return demoStore.getTrips(filters);
    }
    const params = new URLSearchParams();
    if (filters?.cragId && filters.cragId !== 'all') params.set('cragId', filters.cragId);
    if (filters?.style && filters.style !== 'all') params.set('style', filters.style);
    if (filters?.status && filters.status !== 'all') params.set('status', filters.status);
    const qs = params.toString();
    return apiFetch<ClimbingTrip[]>(`/api/trips${qs ? `?${qs}` : ''}`);
  },

  async createTrip(input: CreateTripInput): Promise<ClimbingTrip> {
    if (isLiveDemoMode()) {
      return demoStore.createTrip(input);
    }
    return apiFetch<ClimbingTrip>('/api/trips', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  async joinTrip(tripId: string, gearBringing = ''): Promise<ClimbingTrip> {
    if (isLiveDemoMode()) {
      return demoStore.joinTrip(tripId, gearBringing);
    }
    return apiFetch<ClimbingTrip>(`/api/trips/${encodeURIComponent(tripId)}/join`, {
      method: 'POST',
      body: JSON.stringify({ gearBringing }),
    });
  },

  async leaveTrip(tripId: string): Promise<ClimbingTrip> {
    if (isLiveDemoMode()) {
      return demoStore.leaveTrip(tripId);
    }
    return apiFetch<ClimbingTrip>(`/api/trips/${encodeURIComponent(tripId)}/leave`, {
      method: 'POST',
    });
  },

  async deleteTrip(tripId: string): Promise<void> {
    if (isLiveDemoMode()) {
      demoStore.deleteTrip(tripId);
      return;
    }
    await apiFetch<void>(`/api/trips/${encodeURIComponent(tripId)}`, {
      method: 'DELETE',
    });
  },

  async getCurrentUser(): Promise<User> {
    if (isLiveDemoMode()) {
      return demoStore.getActiveUser();
    }
    return apiFetch<User>('/api/auth/me');
  },

  async getDemoUsers(): Promise<User[]> {
    if (isLiveDemoMode()) {
      return demoStore.getUsers();
    }
    const current = await this.getCurrentUser().catch(() => null);
    return current ? [current] : [];
  },

  async switchDemoUser(userId: string): Promise<User> {
    return demoStore.setActiveUser(userId);
  },

  async registerUser(input: RegisterUserInput): Promise<User> {
    if (isLiveDemoMode()) {
      return demoStore.registerUser(input);
    }
    const res = await apiFetch<{ user: User; token: string }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(input),
    });
    setAuthToken(res.token);
    return res.user;
  },

  async loginUser(username: string, password: string): Promise<User> {
    if (isLiveDemoMode()) {
      const match = demoStore
        .getUsers()
        .find((u) => u.username.toLowerCase() === username.trim().toLowerCase());
      if (!match) throw new Error('Nie znaleziono użytkownika w trybie demo.');
      return demoStore.setActiveUser(match.id);
    }
    const res = await apiFetch<{ user: User; token: string }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    setAuthToken(res.token);
    return res.user;
  },

  resetDemoData(): void {
    if (isLiveDemoMode()) {
      demoStore.reset();
    }
  },
};
