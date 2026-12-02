import React, { useMemo, useState } from 'react';
import { Bookmark, BookmarkCheck, Layers, MapPin, Plus, Search, Star, X } from 'lucide-react';
import type {
  Crag,
  CreateRouteInput,
  Route,
  RouteFilters,
  RouteStyle,
  WallPreset,
} from '../types';
import {
  KURTYKA_GRADES,
  ROUTE_STYLE_LABELS,
  getDefaultFrGrade,
  isGradeInRange,
} from '../utils/grades';

interface RouteExplorerViewProps {
  crags: Crag[];
  routes: Route[];
  onSelectRoute: (routeId: string) => void;
  onCreateRoute: (input: CreateRouteInput) => Promise<Route>;
  projectRouteIds?: Set<string>;
  onToggleProject?: (route: Route) => Promise<void>;
}

const WALL_PRESETS: { value: WallPreset; label: string }[] = [
  { value: 'limestone_slab', label: 'Wapienna płyta (Jura)' },
  { value: 'limestone_overhang', label: 'Wapienne przewieszenie / okap' },
  { value: 'granite_crack', label: 'Granitowa rysa / zacięcie' },
  { value: 'sandstone_boulder', label: 'Piaskowcowy głaz / boulder' },
];

export const RouteExplorerView: React.FC<RouteExplorerViewProps> = ({
  crags,
  routes,
  onSelectRoute,
  onCreateRoute,
  projectRouteIds,
  onToggleProject,
}) => {
  const [filters, setFilters] = useState<RouteFilters>({
    cragId: 'all',
    style: 'all',
    search: '',
    minGrade: 'all',
    maxGrade: 'all',
  });
  const [modalOpen, setModalOpen] = useState(false);

  // Add route modal form state
  const [cragId, setCragId] = useState<string>(crags[0]?.id ?? '');
  const [name, setName] = useState('');
  const [gradePl, setGradePl] = useState('VI.2');
  const [gradeFr, setGradeFr] = useState('6b+');
  const [style, setStyle] = useState<RouteStyle>('sport');
  const [lengthMeters, setLengthMeters] = useState(18);
  const [boltsCount, setBoltsCount] = useState(7);
  const [wallPreset, setWallPreset] = useState<WallPreset>('limestone_slab');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const filteredRoutes = useMemo(() => {
    const q = (filters.search ?? '').trim().toLowerCase();
    return routes.filter((route) => {
      if (filters.cragId && filters.cragId !== 'all' && route.cragId !== filters.cragId) {
        return false;
      }
      if (filters.style && filters.style !== 'all' && route.style !== filters.style) {
        return false;
      }
      if (!isGradeInRange(route.gradePl, filters.minGrade, filters.maxGrade)) {
        return false;
      }
      if (q) {
        const hay = `${route.name} ${route.cragName} ${route.gradePl} ${route.gradeFr} ${route.rockType} ${route.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [routes, filters]);

  const totalBetas = useMemo(
    () => routes.reduce((sum, r) => sum + r.betaCount, 0),
    [routes],
  );

  const handleOpenAddModal = () => {
    setFormError(null);
    if (!cragId && crags[0]) setCragId(crags[0].id);
    setModalOpen(true);
  };

  const handleGradePlChange = (nextPl: string) => {
    setGradePl(nextPl);
    setGradeFr(getDefaultFrGrade(nextPl));
  };

  const handleCreateRoute = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!name.trim()) {
      setFormError('Wpisz nazwę drogi lub bouldera.');
      return;
    }
    const chosenCrag = crags.find((c) => c.id === cragId) ?? crags[0];
    if (!chosenCrag) {
      setFormError('Wybierz rejon wspinaczkowy.');
      return;
    }
    setSaving(true);
    try {
      const created = await onCreateRoute({
        cragId: chosenCrag.id,
        name: name.trim(),
        gradePl,
        gradeFr,
        style,
        lengthMeters,
        boltsCount: style === 'sport' ? boltsCount : 0,
        rockType: chosenCrag.rockType,
        description:
          description.trim() ||
          `Nowa linia w rejonie ${chosenCrag.name} (${ROUTE_STYLE_LABELS[style].toLowerCase()}).`,
        wallPreset,
      });
      setName('');
      setDescription('');
      setModalOpen(false);
      onSelectRoute(created.id);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Nie udało się dodać drogi.');
    } finally {
      setSaving(false);
    }
  };

  const resetFilters = () => {
    setFilters({
      cragId: 'all',
      style: 'all',
      search: '',
      minGrade: 'all',
      maxGrade: 'all',
    });
  };

  return (
    <section aria-label="Odkrywaj trasy wspinaczkowe">
      {/* Guidebook Intro Strip */}
      <div className="editorial-strip">
        <div>
          <h1 className="editorial-title">Polskie skały, sprawdzone patenty i żywe topo.</h1>
          <p className="editorial-lead">
            Przeglądaj drogi sportowe, bouldery i rysy od Doliny Kobylańskiej po Sokoliki. Kliknij
            dowolną linię, aby prześledzić sekwencję chwytów na ścianie lub rozrysować własną betę.
          </p>
        </div>

        <div className="editorial-aside">
          <div className="quick-counters">
            <div>
              <strong>{crags.length}</strong>
              Rejonów
            </div>
            <div>
              <strong>{routes.length}</strong>
              Dróg i boulderów
            </div>
            <div>
              <strong>{totalBetas}</strong>
              Opublikowanych bet
            </div>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={handleOpenAddModal}
            data-testid="open-add-route-btn"
          >
            <Plus size={16} />
            <span>Dodaj drogę</span>
          </button>
        </div>
      </div>

      {/* Filters Panel */}
      <div className="filter-panel" role="search" aria-label="Filtrowanie dróg">
        <label className="field-group">
          <span className="field-label">Szukaj drogi, rejonu lub wyceny</span>
          <div className="search-wrap">
            <Search size={15} />
            <input
              className="input"
              type="search"
              placeholder="Np. Lewitacja, Podlesice, VI.4..."
              value={filters.search ?? ''}
              onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
              data-testid="route-search-input"
            />
          </div>
        </label>

        <label className="field-group">
          <span className="field-label">Rejon</span>
          <select
            className="select"
            value={filters.cragId ?? 'all'}
            onChange={(e) => setFilters((prev) => ({ ...prev, cragId: e.target.value }))}
            data-testid="crag-filter-select"
          >
            <option value="all">Wszystkie rejony</option>
            {crags.map((crag) => (
              <option key={crag.id} value={crag.id}>
                {crag.name}
              </option>
            ))}
          </select>
        </label>

        <label className="field-group">
          <span className="field-label">Styl</span>
          <select
            className="select"
            value={filters.style ?? 'all'}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, style: e.target.value as RouteStyle | 'all' }))
            }
            data-testid="style-filter-select"
          >
            <option value="all">Wszystkie style</option>
            <option value="sport">Sportowa</option>
            <option value="boulder">Boulder</option>
            <option value="trad">Trad</option>
          </select>
        </label>

        <label className="field-group">
          <span className="field-label">Wycena od</span>
          <select
            className="select"
            value={filters.minGrade ?? 'all'}
            onChange={(e) => setFilters((prev) => ({ ...prev, minGrade: e.target.value }))}
            data-testid="min-grade-select"
          >
            <option value="all">Dowolna</option>
            {KURTYKA_GRADES.map((g) => (
              <option key={g.pl} value={g.pl}>
                {g.pl} ({g.fr})
              </option>
            ))}
          </select>
        </label>

        <label className="field-group">
          <span className="field-label">Wycena do</span>
          <select
            className="select"
            value={filters.maxGrade ?? 'all'}
            onChange={(e) => setFilters((prev) => ({ ...prev, maxGrade: e.target.value }))}
            data-testid="max-grade-select"
          >
            <option value="all">Dowolna</option>
            {KURTYKA_GRADES.map((g) => (
              <option key={g.pl} value={g.pl}>
                {g.pl} ({g.fr})
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Results Grid */}
      {filteredRoutes.length === 0 ? (
        <div className="empty-state">
          <p style={{ margin: '0 0 0.75rem' }}>
            Żadna droga nie spełnia wybranych kryteriów filtrowania.
          </p>
          <button type="button" className="btn btn-secondary btn-sm" onClick={resetFilters}>
            Wyczyść filtry
          </button>
        </div>
      ) : (
        <div className="routes-grid" data-testid="routes-grid">
          {filteredRoutes.map((route) => {
            const isProject = projectRouteIds?.has(route.id) ?? false;
            return (
              <div key={route.id} className="route-sheet-wrap">
                <button
                  type="button"
                  className="route-sheet"
                  onClick={() => onSelectRoute(route.id)}
                  data-testid={`route-card-${route.id}`}
                >
                  <div className="route-sheet-top">
                    <div>
                      <h2 className="route-title">{route.name}</h2>
                      <span className="route-crag">
                        <MapPin size={13} />
                        {route.cragName}
                      </span>
                    </div>
                    <div className="grade-stamp">
                      <span className="grade-pl">{route.gradePl}</span>
                      <span className="grade-fr">{route.gradeFr}</span>
                    </div>
                  </div>

                  <p className="route-desc">{route.description}</p>

                  <div className="route-meta-row">
                    <span className={`tag-chip style-${route.style}`}>
                      {ROUTE_STYLE_LABELS[route.style]}
                    </span>
                    <span>{route.rockType}</span>
                    <span className="mono-metric">{route.lengthMeters} m</span>

                    <span className="route-footer-stats">
                      <span title="Średnia ocena" style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                        <Star size={12} fill="#C85A32" stroke="#C85A32" />
                        {route.avgRating > 0 ? route.avgRating.toFixed(1) : '–'}
                      </span>
                      <span title="Liczba przejść">{route.ascentsCount} prz.</span>
                      <span title="Opublikowane bety" style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                        <Layers size={12} />
                        {route.betaCount}
                      </span>
                    </span>
                  </div>
                </button>

                {onToggleProject && (
                  <div className="route-sheet-actions">
                    <span style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                      {isProject ? 'Na Twojej liście projektów' : 'Planujesz tę linię?'}
                    </span>
                    <button
                      type="button"
                      className={`btn btn-sm ${isProject ? 'btn-pine' : 'btn-secondary'}`}
                      onClick={() => void onToggleProject(route)}
                      data-testid={`route-project-toggle-${route.id}`}
                    >
                      {isProject ? <BookmarkCheck size={13} /> : <Bookmark size={13} />}
                      <span>{isProject ? 'W projektach' : 'Dodaj do projektów'}</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Add Route Modal */}
      {modalOpen && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="add-route-title">
          <div className="modal-sheet">
            <div className="modal-header">
              <h2 id="add-route-title" className="modal-title">
                Dodaj nową drogę lub boulder
              </h2>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setModalOpen(false)}
                aria-label="Zamknij okno"
              >
                <X size={18} />
              </button>
            </div>

            <form className="form-stack" onSubmit={handleCreateRoute} data-testid="add-route-form">
              {formError && <div className="error-inline">{formError}</div>}

              <label className="field-group">
                <span className="field-label">Nazwa drogi</span>
                <input
                  className="input"
                  placeholder="Np. Wariant Kominowy"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </label>

              <div className="form-grid-2">
                <label className="field-group">
                  <span className="field-label">Rejon</span>
                  <select
                    className="select"
                    value={cragId}
                    onChange={(e) => setCragId(e.target.value)}
                  >
                    {crags.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.rockType})
                      </option>
                    ))}
                  </select>
                </label>

                <label className="field-group">
                  <span className="field-label">Styl wspinania</span>
                  <select
                    className="select"
                    value={style}
                    onChange={(e) => setStyle(e.target.value as RouteStyle)}
                  >
                    <option value="sport">Sportowa</option>
                    <option value="boulder">Boulder</option>
                    <option value="trad">Trad</option>
                  </select>
                </label>
              </div>

              <div className="form-grid-3">
                <label className="field-group">
                  <span className="field-label">Wycena (Kurtyka)</span>
                  <select
                    className="select"
                    value={gradePl}
                    onChange={(e) => handleGradePlChange(e.target.value)}
                  >
                    {KURTYKA_GRADES.map((g) => (
                      <option key={g.pl} value={g.pl}>
                        {g.pl}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="field-group">
                  <span className="field-label">Wycena (Fr / Font)</span>
                  <input
                    className="input"
                    value={gradeFr}
                    onChange={(e) => setGradeFr(e.target.value)}
                    required
                  />
                </label>

                <label className="field-group">
                  <span className="field-label">Długość (m)</span>
                  <input
                    className="input"
                    type="number"
                    min={2}
                    max={120}
                    value={lengthMeters}
                    onChange={(e) => setLengthMeters(Number(e.target.value))}
                  />
                </label>
              </div>

              <div className="form-grid-2">
                <label className="field-group">
                  <span className="field-label">Formacja / szablon ściany</span>
                  <select
                    className="select"
                    value={wallPreset}
                    onChange={(e) => setWallPreset(e.target.value as WallPreset)}
                  >
                    {WALL_PRESETS.map((preset) => (
                      <option key={preset.value} value={preset.value}>
                        {preset.label}
                      </option>
                    ))}
                  </select>
                </label>

                {style === 'sport' && (
                  <label className="field-group">
                    <span className="field-label">Liczba przelotów</span>
                    <input
                      className="input"
                      type="number"
                      min={1}
                      max={30}
                      value={boltsCount}
                      onChange={(e) => setBoltsCount(Number(e.target.value))}
                    />
                  </label>
                )}
              </div>

              <label className="field-group">
                <span className="field-label">Opis charakteru drogi</span>
                <textarea
                  className="textarea"
                  placeholder="Charakter chwytów, asekuracja, crux, wystawa..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </label>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setModalOpen(false)}>
                  Anuluj
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Zapisywanie...' : 'Opublikuj drogę'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
