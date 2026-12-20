import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { apiClient, isLiveDemoMode } from './api/client';
import { CommunityView } from './components/CommunityView';
import { ConditionsView } from './components/ConditionsView';
import { GradeConverterModal } from './components/GradeConverterModal';
import { Header } from './components/Header';
import { LogbookView } from './components/LogbookView';
import { ProjectsView } from './components/ProjectsView';
import { RouteDetailView } from './components/RouteDetailView';
import { RouteExplorerView } from './components/RouteExplorerView';
import { TripsView } from './components/TripsView';
import type {
  AppView,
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
  RegisterUserInput,
  Route,
  UpdateProjectInput,
  User,
  UserProject,
  UserStats,
} from './types';

function parseHashRoute(): { view: AppView; routeId: string | null } {
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (raw.startsWith('route/')) {
    const id = decodeURIComponent(raw.slice('route/'.length));
    if (id) return { view: 'route', routeId: id };
  }
  if (raw === 'projects') return { view: 'projects', routeId: null };
  if (raw === 'conditions') return { view: 'conditions', routeId: null };
  if (raw === 'trips') return { view: 'trips', routeId: null };
  if (raw === 'logbook') return { view: 'logbook', routeId: null };
  if (raw === 'community') return { view: 'community', routeId: null };
  return { view: 'explore', routeId: null };
}

export const App: React.FC = () => {
  const demoMode = isLiveDemoMode();
  const initialHash = parseHashRoute();

  const [activeView, setActiveView] = useState<AppView>(initialHash.view);
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(initialHash.routeId);
  const [gradeConverterOpen, setGradeConverterOpen] = useState(false);

  const [crags, setCrags] = useState<Crag[]>([]);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [ascents, setAscents] = useState<Ascent[]>([]);
  const [projects, setProjects] = useState<UserProject[]>([]);
  const [conditions, setConditions] = useState<CragCondition[]>([]);
  const [trips, setTrips] = useState<ClimbingTrip[]>([]);
  const [allBetas, setAllBetas] = useState<BetaGuide[]>([]);
  const [routeBetas, setRouteBetas] = useState<BetaGuide[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userStats, setUserStats] = useState<UserStats | null>(null);

  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  const notify = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const loadWorkspaceData = useCallback(async (focusRouteId?: string | null) => {
    const [cragList, routeList, ascentList, conditionList, tripList, demoUsers, activeUser] =
      await Promise.all([
        apiClient.getCrags(),
        apiClient.getRoutes(),
        apiClient.getAscents(),
        apiClient.getConditions(),
        apiClient.getTrips(),
        apiClient.getDemoUsers(),
        apiClient.getCurrentUser(),
      ]);
    const [stats, recentBetas, userProjects] = await Promise.all([
      apiClient.getUserStats(activeUser.id),
      apiClient.getAllRecentBetas(routeList),
      apiClient.getProjects({ userId: activeUser.id }),
    ]);

    setCrags(cragList);
    setRoutes(routeList);
    setAscents(ascentList);
    setConditions(conditionList);
    setTrips(tripList);
    setUsers(demoUsers);
    setCurrentUser(activeUser);
    setUserStats(stats);
    setAllBetas(recentBetas);
    setProjects(userProjects);

    const targetRouteId = focusRouteId ?? null;
    if (targetRouteId) {
      const betasForSelected = await apiClient.getBetasForRoute(targetRouteId);
      setRouteBetas(betasForSelected);
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        await loadWorkspaceData(initialHash.routeId);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [loadWorkspaceData, initialHash.routeId]);

  useEffect(() => {
    const onHashChange = () => {
      const next = parseHashRoute();
      setActiveView(next.view);
      setSelectedRouteId(next.routeId);
      if (next.routeId) {
        void apiClient.getBetasForRoute(next.routeId).then(setRouteBetas);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = useCallback((view: AppView, routeId?: string) => {
    if (view === 'route' && routeId) {
      window.location.hash = `#route/${encodeURIComponent(routeId)}`;
      setSelectedRouteId(routeId);
      setActiveView('route');
      void apiClient.getBetasForRoute(routeId).then(setRouteBetas);
      return;
    }
    window.location.hash = `#${view}`;
    setSelectedRouteId(null);
    setActiveView(view);
  }, []);

  const handleCreateRoute = async (input: CreateRouteInput): Promise<Route> => {
    const created = await apiClient.createRoute(input);
    await loadWorkspaceData(created.id);
    notify(`Dodano drogę „${created.name}” (${created.gradePl}).`);
    return created;
  };

  const handleCreateAscent = async (input: CreateAscentInput): Promise<void> => {
    const created = await apiClient.createAscent(input);
    await loadWorkspaceData(selectedRouteId);
    notify(`Zalogowano przejście: ${created.routeName} (${created.style}).`);
  };

  const handleDeleteAscent = async (ascentId: string): Promise<void> => {
    await apiClient.deleteAscent(ascentId);
    await loadWorkspaceData(selectedRouteId);
    notify('Usunięto wpis z dziennika przejść.');
  };

  const handleCreateProject = async (input: CreateProjectInput): Promise<UserProject> => {
    const created = await apiClient.createProject(input);
    await loadWorkspaceData(selectedRouteId);
    notify(`Dodano „${created.routeName}” do projektów.`);
    return created;
  };

  const handleUpdateProject = async (
    projectId: string,
    patch: UpdateProjectInput,
  ): Promise<UserProject> => {
    const updated = await apiClient.updateProject(projectId, patch);
    await loadWorkspaceData(selectedRouteId);
    notify(`Zaktualizowano projekt „${updated.routeName}”.`);
    return updated;
  };

  const handleDeleteProject = async (projectId: string): Promise<void> => {
    await apiClient.deleteProject(projectId);
    await loadWorkspaceData(selectedRouteId);
    notify('Usunięto drogę z listy projektów.');
  };

  const handleToggleProjectForRoute = async (route: Route): Promise<void> => {
    const existing = projects.find((p) => p.routeId === route.id);
    if (existing) {
      await handleDeleteProject(existing.id);
    } else {
      await handleCreateProject({ routeId: route.id, status: 'planned', priority: 2 });
    }
  };

  const handleLogProjectSend = async (
    project: UserProject,
    ascentInput: CreateAscentInput,
  ): Promise<void> => {
    await apiClient.createAscent(ascentInput);
    await apiClient.updateProject(project.id, { status: 'sent' });
    await loadWorkspaceData(selectedRouteId);
    notify(`Brawo! „${project.routeName}” zalogowane i oznaczone jako zrobione.`);
  };

  const handleCreateCondition = async (
    cragId: string,
    input: CreateConditionInput,
  ): Promise<CragCondition> => {
    const created = await apiClient.createCondition(cragId, input);
    await loadWorkspaceData(selectedRouteId);
    notify(`Zapisano raport warunków dla rejonu ${created.cragName}.`);
    return created;
  };

  const handleCreateTrip = async (input: CreateTripInput): Promise<ClimbingTrip> => {
    const created = await apiClient.createTrip(input);
    await loadWorkspaceData(selectedRouteId);
    notify(`Opublikowano wypad „${created.title}”.`);
    return created;
  };

  const handleJoinTrip = async (
    tripId: string,
    gearBringing: string,
  ): Promise<ClimbingTrip> => {
    const updated = await apiClient.joinTrip(tripId, gearBringing);
    await loadWorkspaceData(selectedRouteId);
    notify(`Dołączono do wypadu „${updated.title}”.`);
    return updated;
  };

  const handleLeaveTrip = async (tripId: string): Promise<ClimbingTrip> => {
    const updated = await apiClient.leaveTrip(tripId);
    await loadWorkspaceData(selectedRouteId);
    notify(`Wypisano się z wypadu „${updated.title}”.`);
    return updated;
  };

  const handleDeleteTrip = async (tripId: string): Promise<void> => {
    await apiClient.deleteTrip(tripId);
    await loadWorkspaceData(selectedRouteId);
    notify('Usunięto wypad z tablicy wyjazdów.');
  };

  const handleCreateBeta = async (
    routeId: string,
    input: CreateBetaInput,
  ): Promise<BetaGuide> => {
    const created = await apiClient.createBeta(routeId, input);
    await loadWorkspaceData(routeId);
    notify(`Opublikowano betę „${created.title}”.`);
    return created;
  };

  const handleToggleVote = async (betaId: string): Promise<BetaGuide> => {
    const updated = await apiClient.toggleBetaVote(betaId);
    if (selectedRouteId) {
      const refreshed = await apiClient.getBetasForRoute(selectedRouteId);
      setRouteBetas(refreshed);
    }
    return updated;
  };

  const handleLoadComments = async (betaId: string): Promise<Comment[]> => {
    return apiClient.getComments(betaId);
  };

  const handleAddComment = async (betaId: string, body: string): Promise<Comment> => {
    const added = await apiClient.createComment(betaId, body);
    if (selectedRouteId) {
      const refreshed = await apiClient.getBetasForRoute(selectedRouteId);
      setRouteBetas(refreshed);
    }
    notify('Dodano komentarz do bety.');
    return added;
  };

  const handleSwitchUser = async (userId: string): Promise<void> => {
    const nextUser = await apiClient.switchDemoUser(userId);
    await loadWorkspaceData(selectedRouteId);
    notify(`Aktywny profil: ${nextUser.displayName}.`);
  };

  const handleRegisterUser = async (input: RegisterUserInput): Promise<void> => {
    const nextUser = await apiClient.registerUser(input);
    await loadWorkspaceData(selectedRouteId);
    notify(`Utworzono i aktywowano profil ${nextUser.displayName}.`);
  };

  const handleResetDemo = async (): Promise<void> => {
    apiClient.resetDemoData();
    await loadWorkspaceData(selectedRouteId);
    notify('Przywrócono domyślne dane startowe CragBeta.');
  };

  const selectedRoute = routes.find((r) => r.id === selectedRouteId) ?? null;
  const userAscents = currentUser
    ? ascents.filter((a) => a.userId === currentUser.id)
    : [];

  const projectRouteIds = useMemo(
    () => new Set(projects.map((p) => p.routeId)),
    [projects],
  );

  const selectedRouteProject = selectedRoute
    ? projects.find((p) => p.routeId === selectedRoute.id) ?? null
    : null;

  const selectedRouteLatestCondition = selectedRoute
    ? conditions.find((c) => c.cragId === selectedRoute.cragId) ?? null
    : null;

  return (
    <div className="app-shell">
      <Header
        activeView={activeView}
        onNavigate={(view) => navigateTo(view)}
        onOpenGradeConverter={() => setGradeConverterOpen(true)}
        currentUser={currentUser}
        isDemoMode={demoMode}
      />

      <main className="main-container">
        {loading ? (
          <div className="empty-state">Ładowanie przewodnika wspinaczkowego CragBeta...</div>
        ) : activeView === 'route' && selectedRoute ? (
          <RouteDetailView
            route={selectedRoute}
            betas={routeBetas}
            onBack={() => navigateTo('explore')}
            onCreateBeta={handleCreateBeta}
            onToggleVote={handleToggleVote}
            onLoadComments={handleLoadComments}
            onAddComment={handleAddComment}
            onLogAscent={handleCreateAscent}
            project={selectedRouteProject}
            onToggleProject={handleToggleProjectForRoute}
            latestCondition={selectedRouteLatestCondition}
            onOpenConditions={() => navigateTo('conditions')}
          />
        ) : activeView === 'projects' && currentUser ? (
          <ProjectsView
            currentUser={currentUser}
            routes={routes}
            projects={projects}
            onCreateProject={handleCreateProject}
            onUpdateProject={handleUpdateProject}
            onDeleteProject={handleDeleteProject}
            onLogProjectSend={handleLogProjectSend}
            onOpenRoute={(id) => navigateTo('route', id)}
          />
        ) : activeView === 'conditions' ? (
          <ConditionsView
            crags={crags}
            routes={routes}
            conditions={conditions}
            onCreateCondition={handleCreateCondition}
            onExploreCragRoutes={() => navigateTo('explore')}
          />
        ) : activeView === 'trips' && currentUser ? (
          <TripsView
            currentUser={currentUser}
            crags={crags}
            trips={trips}
            onCreateTrip={handleCreateTrip}
            onJoinTrip={handleJoinTrip}
            onLeaveTrip={handleLeaveTrip}
            onDeleteTrip={handleDeleteTrip}
          />
        ) : activeView === 'logbook' && currentUser && userStats ? (
          <LogbookView
            currentUser={currentUser}
            routes={routes}
            ascents={userAscents}
            stats={userStats}
            onCreateAscent={handleCreateAscent}
            onDeleteAscent={handleDeleteAscent}
            onOpenRoute={(id) => navigateTo('route', id)}
          />
        ) : activeView === 'community' && currentUser ? (
          <CommunityView
            users={users}
            currentUser={currentUser}
            routes={routes}
            ascents={ascents}
            betas={allBetas}
            isDemoMode={demoMode}
            onSwitchUser={handleSwitchUser}
            onRegisterUser={handleRegisterUser}
            onResetDemo={handleResetDemo}
            onOpenRoute={(id) => navigateTo('route', id)}
          />
        ) : (
          <RouteExplorerView
            crags={crags}
            routes={routes}
            onSelectRoute={(id) => navigateTo('route', id)}
            onCreateRoute={handleCreateRoute}
            projectRouteIds={projectRouteIds}
            onToggleProject={handleToggleProjectForRoute}
          />
        )}
      </main>

      <footer className="app-footer">
        <div className="app-footer-inner">
          <span>CragBeta — społecznościowy przewodnik wspinaczkowy i dziennik przejść</span>
          <span>
            {demoMode
              ? 'Tryb Live Demo zapisuje zmiany w pamięci przeglądarki (localStorage).'
              : 'Połączono z serwerem PostgreSQL REST API.'}
          </span>
        </div>
      </footer>

      {gradeConverterOpen && (
        <GradeConverterModal onClose={() => setGradeConverterOpen(false)} />
      )}

      {toast && (
        <div className="toast-banner" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
};

export default App;
