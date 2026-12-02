import React, { useMemo, useState } from 'react';
import { CheckCircle2, MapPin, Plus, Target, Trash2 } from 'lucide-react';
import type {
  CreateAscentInput,
  CreateProjectInput,
  ProjectPriority,
  ProjectStatus,
  Route,
  UpdateProjectInput,
  User,
  UserProject,
} from '../types';
import {
  PROJECT_PRIORITY_META,
  PROJECT_STATUS_META,
  formatPolishDate,
} from '../utils/grades';
import { QuickAscentModal } from './QuickAscentModal';

interface ProjectsViewProps {
  currentUser: User;
  routes: Route[];
  projects: UserProject[];
  onCreateProject: (input: CreateProjectInput) => Promise<UserProject>;
  onUpdateProject: (projectId: string, patch: UpdateProjectInput) => Promise<UserProject>;
  onDeleteProject: (projectId: string) => Promise<void>;
  onLogProjectSend: (project: UserProject, ascentInput: CreateAscentInput) => Promise<void>;
  onOpenRoute: (routeId: string) => void;
}

const ALL_STATUSES: ProjectStatus[] = ['planned', 'working', 'close', 'sent'];
const ALL_PRIORITIES: ProjectPriority[] = [1, 2, 3];

export const ProjectsView: React.FC<ProjectsViewProps> = ({
  currentUser,
  routes,
  projects,
  onCreateProject,
  onUpdateProject,
  onDeleteProject,
  onLogProjectSend,
  onOpenRoute,
}) => {
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | 'all'>('all');
  const [addOpen, setAddOpen] = useState(false);

  // Add project form state
  const existingRouteIds = useMemo(
    () => new Set(projects.map((p) => p.routeId)),
    [projects],
  );
  const availableRoutes = useMemo(
    () => routes.filter((r) => !existingRouteIds.has(r.id)),
    [routes, existingRouteIds],
  );

  const [newRouteId, setNewRouteId] = useState<string>('');
  const [newStatus, setNewStatus] = useState<ProjectStatus>('planned');
  const [newPriority, setNewPriority] = useState<ProjectPriority>(2);
  const [newNote, setNewNote] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  // Inline note editing per project id
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [sendingProject, setSendingProject] = useState<UserProject | null>(null);

  const filteredProjects = useMemo(() => {
    if (statusFilter === 'all') return projects;
    return projects.filter((p) => p.status === statusFilter);
  }, [projects, statusFilter]);

  const countsByStatus = useMemo(() => {
    const counts: Record<ProjectStatus, number> = {
      planned: 0,
      working: 0,
      close: 0,
      sent: 0,
    };
    for (const p of projects) {
      counts[p.status] = (counts[p.status] ?? 0) + 1;
    }
    return counts;
  }, [projects]);

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const targetRouteId = newRouteId || availableRoutes[0]?.id;
    if (!targetRouteId) {
      setFormError('Wszystkie dostępne drogi są już na Twojej liście projektów.');
      return;
    }
    try {
      await onCreateProject({
        routeId: targetRouteId,
        status: newStatus,
        priority: newPriority,
        highpointNote: newNote,
      });
      setNewRouteId('');
      setNewNote('');
      setAddOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Nie udało się dodać projektu.');
    }
  };

  const handleSaveNote = async (project: UserProject) => {
    const draft = noteDrafts[project.id];
    if (draft === undefined || draft.trim() === project.highpointNote) return;
    await onUpdateProject(project.id, { highpointNote: draft });
    setNoteDrafts((prev) => {
      const next = { ...prev };
      delete next[project.id];
      return next;
    });
  };

  const sendingRoute = sendingProject
    ? routes.find((r) => r.id === sendingProject.routeId) ?? null
    : null;

  return (
    <section aria-label="Moje projekty wspinaczkowe">
      <div className="editorial-strip" style={{ marginBottom: '1.25rem' }}>
        <div>
          <h1 className="editorial-title">Moje projekty — {currentUser.displayName}</h1>
          <p className="editorial-lead">
            Zarządzaj swoją listą celów w skałach, licz sesje na projektach, zapisuj najwyższy
            punkt i przenoś zrealizowane drogi jednym kliknięciem do dziennika przejść.
          </p>
        </div>

        <div className="editorial-aside">
          <div className="quick-counters">
            <div>
              <strong>{projects.length - countsByStatus.sent}</strong>
              Aktywnych
            </div>
            <div>
              <strong>{countsByStatus.close}</strong>
              Blisko przejścia
            </div>
            <div>
              <strong>{countsByStatus.sent}</strong>
              Zrobionych
            </div>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setFormError(null);
              if (!newRouteId && availableRoutes[0]) setNewRouteId(availableRoutes[0].id);
              setAddOpen((prev) => !prev);
            }}
            data-testid="toggle-add-project-btn"
          >
            <Plus size={16} />
            <span>{addOpen ? 'Ukryj formularz' : 'Dodaj projekt'}</span>
          </button>
        </div>
      </div>

      {/* Add Project Drawer */}
      {addOpen && (
        <form
          className="sheet-card form-stack"
          style={{ marginBottom: '1.25rem', borderColor: 'var(--accent-terracotta)' }}
          onSubmit={handleAddProject}
          data-testid="add-project-form"
        >
          <div className="section-bar">
            <h2 className="section-heading">Dodaj drogę do listy projektów</h2>
          </div>

          {formError && <div className="error-inline">{formError}</div>}

          {availableRoutes.length === 0 ? (
            <p style={{ margin: 0, color: 'var(--ink-secondary)' }}>
              Wszystkie drogi z bazy są już dodane do Twoich projektów.
            </p>
          ) : (
            <>
              <div className="form-grid-3">
                <label className="field-group">
                  <span className="field-label">Droga lub boulder</span>
                  <select
                    className="select"
                    value={newRouteId || availableRoutes[0]?.id || ''}
                    onChange={(e) => setNewRouteId(e.target.value)}
                    data-testid="project-route-select"
                  >
                    {availableRoutes.map((route) => (
                      <option key={route.id} value={route.id}>
                        {route.name} — {route.cragName} ({route.gradePl})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="field-group">
                  <span className="field-label">Status</span>
                  <select
                    className="select"
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as ProjectStatus)}
                  >
                    {ALL_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {PROJECT_STATUS_META[s].label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="field-group">
                  <span className="field-label">Priorytet</span>
                  <select
                    className="select"
                    value={newPriority}
                    onChange={(e) => setNewPriority(Number(e.target.value) as ProjectPriority)}
                  >
                    {ALL_PRIORITIES.map((p) => (
                      <option key={p} value={p}>
                        {PROJECT_PRIORITY_META[p].label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="field-group">
                <span className="field-label">Notatka / highpoint</span>
                <input
                  className="input"
                  placeholder="Np. Spadłem z ostatniej klamki po cruxie..."
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                />
              </label>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setAddOpen(false)}>
                  Anuluj
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  Zapisz projekt
                </button>
              </div>
            </>
          )}
        </form>
      )}

      {/* Status Filter Pills */}
      <div className="status-tabs" role="tablist" aria-label="Filtruj projekty według statusu">
        <button
          type="button"
          role="tab"
          aria-selected={statusFilter === 'all'}
          className={`status-tab-btn ${statusFilter === 'all' ? 'active' : ''}`}
          onClick={() => setStatusFilter('all')}
          data-testid="project-filter-all"
        >
          <span>Wszystkie</span>
          <span className="mono-metric">{projects.length}</span>
        </button>
        {ALL_STATUSES.map((status) => (
          <button
            key={status}
            type="button"
            role="tab"
            aria-selected={statusFilter === status}
            className={`status-tab-btn ${statusFilter === status ? 'active' : ''}`}
            onClick={() => setStatusFilter(status)}
            data-testid={`project-filter-${status}`}
          >
            <span>{PROJECT_STATUS_META[status].label}</span>
            <span className="mono-metric">{countsByStatus[status]}</span>
          </button>
        ))}
      </div>

      {/* Projects List */}
      {filteredProjects.length === 0 ? (
        <div className="empty-state">
          <Target size={28} style={{ marginBottom: 8, opacity: 0.6 }} />
          <p style={{ margin: '0 0 0.75rem' }}>
            Brak projektów w tej kategorii. Dodaj drogę z powyższego formularza lub bezpośrednio z
            listy tras.
          </p>
        </div>
      ) : (
        <div className="projects-grid" data-testid="projects-grid">
          {filteredProjects.map((project) => {
            const currentNote =
              noteDrafts[project.id] !== undefined
                ? noteDrafts[project.id]
                : project.highpointNote;
            const noteDirty =
              noteDrafts[project.id] !== undefined &&
              noteDrafts[project.id].trim() !== project.highpointNote;

            return (
              <article
                key={project.id}
                className="project-card"
                data-testid={`project-card-${project.id}`}
              >
                <div className="route-sheet-top">
                  <div>
                    <button
                      type="button"
                      className="beta-title-btn"
                      style={{ fontSize: '1.08rem' }}
                      onClick={() => onOpenRoute(project.routeId)}
                    >
                      {project.routeName}
                    </button>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4, flexWrap: 'wrap' }}>
                      <span className="route-crag">
                        <MapPin size={13} />
                        {project.cragName}
                      </span>
                      <span className={`project-status-pill tone-${project.status}`}>
                        {PROJECT_STATUS_META[project.status].label}
                      </span>
                    </div>
                  </div>
                  <div className="grade-stamp">
                    <span className="grade-pl">{project.routeGradePl}</span>
                    <span className="grade-fr">{project.routeGradeFr}</span>
                  </div>
                </div>

                {/* Status & Priority selectors */}
                <div className="project-controls-row">
                  <label className="field-group">
                    <span className="field-label">Status</span>
                    <select
                      className="select"
                      aria-label={`Status projektu ${project.routeName}`}
                      value={project.status}
                      onChange={(e) =>
                        void onUpdateProject(project.id, {
                          status: e.target.value as ProjectStatus,
                        })
                      }
                    >
                      {ALL_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {PROJECT_STATUS_META[s].label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="field-group">
                    <span className="field-label">Priorytet</span>
                    <select
                      className="select"
                      aria-label={`Priorytet projektu ${project.routeName}`}
                      value={project.priority}
                      onChange={(e) =>
                        void onUpdateProject(project.id, {
                          priority: Number(e.target.value) as ProjectPriority,
                        })
                      }
                    >
                      {ALL_PRIORITIES.map((p) => (
                        <option key={p} value={p}>
                          {PROJECT_PRIORITY_META[p].label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                {/* Sessions Counter */}
                <div className="project-session-row">
                  <div>
                    <span style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
                      Sesje na projekcie:{' '}
                    </span>
                    <strong className="mono-metric" data-testid={`project-sessions-${project.id}`}>
                      {project.sessionsCount}
                    </strong>
                    {project.targetDate && (
                      <span style={{ fontSize: '0.76rem', color: 'var(--ink-muted)', marginLeft: 8 }}>
                        Cel: {formatPolishDate(project.targetDate)}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() =>
                      void onUpdateProject(project.id, {
                        sessionsCount: project.sessionsCount + 1,
                        status: project.status === 'planned' ? 'working' : project.status,
                      })
                    }
                    data-testid={`project-inc-session-${project.id}`}
                  >
                    +1 sesja
                  </button>
                </div>

                {/* Editable Highpoint Note */}
                <div className="field-group">
                  <span className="field-label">Highpoint / notatka z prób</span>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <input
                      className="input"
                      aria-label={`Notatka highpoint dla ${project.routeName}`}
                      placeholder="Np. Spadłem z ostatniej klamki po cruxie..."
                      value={currentNote}
                      onChange={(e) =>
                        setNoteDrafts((prev) => ({
                          ...prev,
                          [project.id]: e.target.value,
                        }))
                      }
                    />
                    {noteDirty && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => void handleSaveNote(project)}
                      >
                        Zapisz
                      </button>
                    )}
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="project-footer-actions">
                  <button
                    type="button"
                    className="btn btn-pine btn-sm"
                    onClick={() => setSendingProject(project)}
                    data-testid={`project-log-send-${project.id}`}
                  >
                    <CheckCircle2 size={14} />
                    <span>Zaloguj przejście</span>
                  </button>

                  <button
                    type="button"
                    className="btn btn-danger-ghost btn-sm"
                    onClick={() => void onDeleteProject(project.id)}
                    aria-label={`Usuń projekt ${project.routeName}`}
                    data-testid={`project-delete-${project.id}`}
                  >
                    <Trash2 size={14} />
                    <span>Usuń</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {sendingProject && sendingRoute && (
        <QuickAscentModal
          route={sendingRoute}
          onClose={() => setSendingProject(null)}
          onSubmit={async (ascentInput) => {
            await onLogProjectSend(sendingProject, ascentInput);
          }}
        />
      )}
    </section>
  );
};
