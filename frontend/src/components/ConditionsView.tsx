import React, { useMemo, useState } from 'react';
import { CloudSun, Compass, Footprints, Plus, Thermometer, Users, X } from 'lucide-react';
import type {
  Crag,
  CragCondition,
  CreateConditionInput,
  CrowdLevel,
  FrictionLevel,
  RockStatus,
  Route,
} from '../types';
import {
  CROWD_META,
  FRICTION_META,
  ROCK_STATUS_META,
  formatPolishDate,
} from '../utils/grades';

interface ConditionsViewProps {
  crags: Crag[];
  routes: Route[];
  conditions: CragCondition[];
  onCreateCondition: (cragId: string, input: CreateConditionInput) => Promise<CragCondition>;
  onExploreCragRoutes: () => void;
}

const ROCK_STATUSES: RockStatus[] = ['dry', 'damp', 'wet', 'icy'];
const FRICTION_LEVELS: FrictionLevel[] = ['great', 'good', 'poor'];
const CROWD_LEVELS: CrowdLevel[] = ['quiet', 'moderate', 'busy'];

export const ConditionsView: React.FC<ConditionsViewProps> = ({
  crags,
  routes,
  conditions,
  onCreateCondition,
  onExploreCragRoutes,
}) => {
  const [modalCragId, setModalCragId] = useState<string | null>(null);
  const [expandedHistory, setExpandedHistory] = useState<Record<string, boolean>>({});

  // Report condition form state
  const [rockStatus, setRockStatus] = useState<RockStatus>('dry');
  const [friction, setFriction] = useState<FrictionLevel>('great');
  const [crowdLevel, setCrowdLevel] = useState<CrowdLevel>('moderate');
  const [temperatureC, setTemperatureC] = useState<number>(15);
  const [notes, setNotes] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const conditionsByCrag = useMemo(() => {
    const map = new Map<string, CragCondition[]>();
    for (const c of conditions) {
      const list = map.get(c.cragId) ?? [];
      list.push(c);
      map.set(c.cragId, list);
    }
    return map;
  }, [conditions]);

  const routeCountByCrag = useMemo(() => {
    const map = new Map<string, number>();
    for (const r of routes) {
      map.set(r.cragId, (map.get(r.cragId) ?? 0) + 1);
    }
    return map;
  }, [routes]);

  const dryCragsCount = useMemo(() => {
    let count = 0;
    for (const crag of crags) {
      const latest = conditionsByCrag.get(crag.id)?.[0];
      if (latest?.rockStatus === 'dry') count += 1;
    }
    return count;
  }, [crags, conditionsByCrag]);

  const openReportModal = (cragId: string) => {
    setFormError(null);
    setRockStatus('dry');
    setFriction('great');
    setCrowdLevel('moderate');
    setTemperatureC(15);
    setNotes('');
    setModalCragId(cragId);
  };

  const handleSubmitCondition = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalCragId) return;
    setFormError(null);
    if (temperatureC < -30 || temperatureC > 50) {
      setFormError('Temperatura musi mieścić się w przedziale od -30°C do 50°C.');
      return;
    }
    setSaving(true);
    try {
      await onCreateCondition(modalCragId, {
        rockStatus,
        friction,
        crowdLevel,
        temperatureC,
        notes,
      });
      setModalCragId(null);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Nie udało się wysłać raportu.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section aria-label="Rejony i aktualne warunki w skałach">
      <div className="editorial-strip" style={{ marginBottom: '1.25rem' }}>
        <div>
          <h1 className="editorial-title">Rejony i warunki w skałach</h1>
          <p className="editorial-lead">
            Sprawdź przed wyjazdem, czy skała jest sucha, jakie panuje tarcie i czy pod ścianą jest
            tłoczno. Pomóż społeczności i dodaj świeży raport prosto z rejonu.
          </p>
        </div>

        <div className="editorial-aside">
          <div className="quick-counters">
            <div>
              <strong>{crags.length}</strong>
              Rejonów
            </div>
            <div>
              <strong>{dryCragsCount}</strong>
              Suchych teraz
            </div>
            <div>
              <strong>{conditions.length}</strong>
              Raportów
            </div>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => openReportModal(crags[0]?.id ?? '')}
            data-testid="open-report-condition-btn"
          >
            <Plus size={16} />
            <span>Zgłoś warunki</span>
          </button>
        </div>
      </div>

      <div className="crags-grid" data-testid="crags-conditions-grid">
        {crags.map((crag) => {
          const reports = conditionsByCrag.get(crag.id) ?? [];
          const latest = reports[0] ?? null;
          const routeCount = routeCountByCrag.get(crag.id) ?? 0;
          const isHistoryOpen = Boolean(expandedHistory[crag.id]);

          return (
            <article
              key={crag.id}
              className="crag-condition-card"
              data-testid={`crag-condition-card-${crag.id}`}
            >
              <div className="route-sheet-top">
                <div>
                  <h2 className="route-title" style={{ fontSize: '1.15rem' }}>
                    {crag.name}
                  </h2>
                  <div style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
                    {crag.region} · {crag.rockType}
                  </div>
                </div>

                {latest ? (
                  <span
                    className={`rock-status-pill tone-${latest.rockStatus}`}
                    data-testid={`crag-rock-status-${crag.id}`}
                  >
                    <CloudSun size={14} />
                    <span>{ROCK_STATUS_META[latest.rockStatus].label}</span>
                  </span>
                ) : (
                  <span className="tag-chip">Brak raportów</span>
                )}
              </div>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <Footprints size={13} />
                  {crag.approachMinutes} min podejścia
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <Compass size={13} />
                  {routeCount} dróg w bazie
                </span>
              </div>

              <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--ink-secondary)' }}>
                {crag.description}
              </p>

              {latest && (
                <>
                  <div className="condition-metrics-row">
                    <div className="condition-metric-tile">
                      <span>Tarcie</span>
                      <strong>{FRICTION_META[latest.friction].label}</strong>
                    </div>
                    <div className="condition-metric-tile">
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                        <Users size={11} /> Tłok
                      </span>
                      <strong>{CROWD_META[latest.crowdLevel].label}</strong>
                    </div>
                    <div className="condition-metric-tile">
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                        <Thermometer size={11} /> Temp.
                      </span>
                      <strong className="mono-metric">{latest.temperatureC}°C</strong>
                    </div>
                  </div>

                  {latest.notes && (
                    <div className="condition-history-item">
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--ink-secondary)', marginBottom: 3 }}>
                        <strong>{latest.userDisplayName}</strong>
                        <span>{formatPolishDate(latest.reportedAt)}</span>
                      </div>
                      <div>{latest.notes}</div>
                    </div>
                  )}
                </>
              )}

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  marginTop: 'auto',
                  paddingTop: 6,
                }}
              >
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => openReportModal(crag.id)}
                    data-testid={`report-crag-btn-${crag.id}`}
                  >
                    Zgłoś warunki
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={onExploreCragRoutes}
                  >
                    Drogi
                  </button>
                </div>

                {reports.length > 1 && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() =>
                      setExpandedHistory((prev) => ({
                        ...prev,
                        [crag.id]: !prev[crag.id],
                      }))
                    }
                  >
                    {isHistoryOpen
                      ? 'Ukryj historię'
                      : `Historia (${reports.length})`}
                  </button>
                )}
              </div>

              {isHistoryOpen && reports.length > 1 && (
                <div className="condition-history">
                  {reports.slice(1).map((rep) => (
                    <div key={rep.id} className="condition-history-item">
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--ink-secondary)', marginBottom: 2 }}>
                        <span>
                          <strong>{rep.userDisplayName}</strong> · {ROCK_STATUS_META[rep.rockStatus].label} ·{' '}
                          {rep.temperatureC}°C
                        </span>
                        <span>{formatPolishDate(rep.reportedAt)}</span>
                      </div>
                      <div>{rep.notes || 'Brak dodatkowych uwag.'}</div>
                    </div>
                  ))}
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* Report Condition Modal */}
      {modalCragId !== null && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="report-condition-title"
        >
          <div className="modal-sheet">
            <div className="modal-header">
              <h2 id="report-condition-title" className="modal-title">
                Zgłoś aktualne warunki w skałach
              </h2>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setModalCragId(null)}
                aria-label="Zamknij okno"
              >
                <X size={18} />
              </button>
            </div>

            <form
              className="form-stack"
              onSubmit={handleSubmitCondition}
              data-testid="report-condition-form"
            >
              {formError && <div className="error-inline">{formError}</div>}

              <label className="field-group">
                <span className="field-label">Rejon</span>
                <select
                  className="select"
                  value={modalCragId}
                  onChange={(e) => setModalCragId(e.target.value)}
                  data-testid="condition-crag-select"
                >
                  {crags.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.rockType})
                    </option>
                  ))}
                </select>
              </label>

              <div className="form-grid-2">
                <label className="field-group">
                  <span className="field-label">Stan skały</span>
                  <select
                    className="select"
                    value={rockStatus}
                    onChange={(e) => setRockStatus(e.target.value as RockStatus)}
                    data-testid="condition-rock-select"
                  >
                    {ROCK_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {ROCK_STATUS_META[s].label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="field-group">
                  <span className="field-label">Tarcie</span>
                  <select
                    className="select"
                    value={friction}
                    onChange={(e) => setFriction(e.target.value as FrictionLevel)}
                    data-testid="condition-friction-select"
                  >
                    {FRICTION_LEVELS.map((f) => (
                      <option key={f} value={f}>
                        {FRICTION_META[f].label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="form-grid-2">
                <label className="field-group">
                  <span className="field-label">Tłok w rejonie</span>
                  <select
                    className="select"
                    value={crowdLevel}
                    onChange={(e) => setCrowdLevel(e.target.value as CrowdLevel)}
                    data-testid="condition-crowd-select"
                  >
                    {CROWD_LEVELS.map((cl) => (
                      <option key={cl} value={cl}>
                        {CROWD_META[cl].label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="field-group">
                  <span className="field-label">Temperatura (°C)</span>
                  <input
                    className="input"
                    type="number"
                    min={-30}
                    max={50}
                    value={temperatureC}
                    onChange={(e) => setTemperatureC(Number(e.target.value))}
                    data-testid="condition-temp-input"
                  />
                </label>
              </div>

              <label className="field-group">
                <span className="field-label">Uwagi ze ściany</span>
                <textarea
                  className="textarea"
                  placeholder="Np. Sektor wschodni zupełnie suchy, w cieniu chłód i świetny warun..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  data-testid="condition-notes-input"
                />
              </label>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setModalCragId(null)}
                >
                  Anuluj
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Wysyłanie...' : 'Wyślij raport'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
