import React, { useState } from 'react';
import { Download, FileSpreadsheet, Trash2 } from 'lucide-react';
import type {
  Ascent,
  AscentStyle,
  CreateAscentInput,
  Route,
  User,
  UserStats,
} from '../types';
import {
  buildExportFilename,
  formatAscentsAsCsv,
  formatAscentsAsJson,
  triggerFileDownload,
} from '../utils/exportLogbook';
import {
  ASCENT_STYLE_LABELS,
  KURTYKA_GRADES,
  formatApeIndex,
  formatPolishDate,
} from '../utils/grades';

interface LogbookViewProps {
  currentUser: User;
  routes: Route[];
  ascents: Ascent[];
  stats: UserStats;
  onCreateAscent: (input: CreateAscentInput) => Promise<void>;
  onDeleteAscent: (ascentId: string) => Promise<void>;
  onOpenRoute: (routeId: string) => void;
}

const STYLES: AscentStyle[] = ['OS', 'Flash', 'RP', 'PP', 'TR'];

export const LogbookView: React.FC<LogbookViewProps> = ({
  currentUser,
  routes,
  ascents,
  stats,
  onCreateAscent,
  onDeleteAscent,
  onOpenRoute,
}) => {
  const [routeId, setRouteId] = useState<string>(routes[0]?.id ?? '');
  const [style, setStyle] = useState<AscentStyle>('RP');
  const [attempts, setAttempts] = useState<number>(2);
  const [climbedAt, setClimbedAt] = useState<string>(new Date().toISOString().slice(0, 10));
  const [perceivedGrade, setPerceivedGrade] = useState<string>(routes[0]?.gradePl ?? 'VI.2');
  const [rating, setRating] = useState<number>(5);
  const [notes, setNotes] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const maxPyramidCount = Math.max(1, ...stats.pyramid.map((row) => row.count));
  const cleanFirstGoCount = (stats.styleBreakdown.OS ?? 0) + (stats.styleBreakdown.Flash ?? 0);

  const handleRouteChange = (nextRouteId: string) => {
    setRouteId(nextRouteId);
    const chosen = routes.find((r) => r.id === nextRouteId);
    if (chosen) {
      setPerceivedGrade(chosen.gradePl);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const chosenId = routeId || routes[0]?.id;
    if (!chosenId) {
      setError('Wybierz drogę z listy.');
      return;
    }
    setSaving(true);
    try {
      await onCreateAscent({
        routeId: chosenId,
        style,
        attempts: style === 'OS' || style === 'Flash' ? 1 : attempts,
        climbedAt,
        perceivedGrade,
        rating,
        notes,
      });
      setNotes('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nie udało się zapisać przejścia.');
    } finally {
      setSaving(false);
    }
  };

  const handleExportCsv = () => {
    const csv = formatAscentsAsCsv(ascents);
    const filename = buildExportFilename(currentUser.username, 'csv');
    triggerFileDownload(filename, csv, 'text/csv;charset=utf-8;');
  };

  const handleExportJson = () => {
    const json = formatAscentsAsJson(ascents, currentUser);
    const filename = buildExportFilename(currentUser.username, 'json');
    triggerFileDownload(filename, json, 'application/json;charset=utf-8;');
  };

  return (
    <section aria-label="Dziennik przejść i piramida">
      <div className="editorial-strip" style={{ marginBottom: '1.25rem' }}>
        <div>
          <h1 className="editorial-title">Dziennik przejść — {currentUser.displayName}</h1>
          <p className="editorial-lead">
            Śledź przejścia w stylu OS, Flash i RP, buduj swoją piramidę wycen i notuj warunki w
            skałach. Parametry profilu: {currentUser.heightCm} cm · ape{' '}
            {formatApeIndex(currentUser.apeIndexCm)} · domowy rejon: {currentUser.homeCrag}.
          </p>
        </div>

        <div className="editorial-aside">
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleExportCsv}
              disabled={ascents.length === 0}
              data-testid="export-logbook-csv-btn"
            >
              <FileSpreadsheet size={14} />
              <span>Eksportuj CSV</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={handleExportJson}
              disabled={ascents.length === 0}
              data-testid="export-logbook-json-btn"
            >
              <Download size={14} />
              <span>Eksportuj JSON</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Summary Metrics */}
      <div className="metrics-strip">
        <div className="metric-box">
          <div className="metric-label">Najtrudniejsze przejście</div>
          <div className="metric-value">
            {stats.hardestRoute ? stats.hardestRoute.gradePl : '–'}
          </div>
          <div className="metric-sub">
            {stats.hardestRoute
              ? `${stats.hardestRoute.routeName} (${stats.hardestRoute.style})`
              : 'Zaloguj pierwsze przejście'}
          </div>
        </div>

        <div className="metric-box">
          <div className="metric-label">Zalogowane przejścia</div>
          <div className="metric-value">{stats.totalAscents}</div>
          <div className="metric-sub">Wszystkie style w dzienniku</div>
        </div>

        <div className="metric-box">
          <div className="metric-label">Przewspinane metry</div>
          <div className="metric-value">{stats.totalMeters} m</div>
          <div className="metric-sub">Suma długości dróg i boulderów</div>
        </div>

        <div className="metric-box">
          <div className="metric-label">OS + Flash</div>
          <div className="metric-value">{cleanFirstGoCount}</div>
          <div className="metric-sub">
            {stats.totalAscents > 0
              ? `${Math.round((cleanFirstGoCount / stats.totalAscents) * 100)}% w 1. próbie`
              : 'Brak danych'}
          </div>
        </div>
      </div>

      {/* Pyramid + Quick Log Form */}
      <div className="logbook-grid">
        <div className="sheet-card" data-testid="grade-pyramid-card">
          <div className="section-bar">
            <h2 className="section-heading">Piramida przejść</h2>
            <span style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
              Skala Kurtyki
            </span>
          </div>

          {stats.pyramid.length === 0 ? (
            <p style={{ color: 'var(--ink-secondary)', marginTop: '0.8rem', fontSize: '0.9rem' }}>
              Twoja piramida jest jeszcze pusta. Zaloguj przejście w formularzu obok, aby zobaczyć
              rozkład wycen.
            </p>
          ) : (
            <div className="pyramid-rows">
              {stats.pyramid.map((row) => {
                const widthPercent = Math.max(12, Math.round((row.count / maxPyramidCount) * 100));
                return (
                  <div key={row.gradePl} className="pyramid-row">
                    <span className="pyramid-grade">{row.gradePl}</span>
                    <div className="pyramid-track" aria-label={`${row.gradePl}: ${row.count} przejść`}>
                      <div className="pyramid-bar" style={{ width: `${widthPercent}%` }}>
                        {row.count}
                      </div>
                    </div>
                    <span className="mono-metric" style={{ textAlign: 'right', color: 'var(--ink-secondary)' }}>
                      {row.count}×
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          <div className="style-pills-row" aria-label="Podział na style przejść">
            {STYLES.map((s) => (
              <span key={s} className="style-stat-badge" title={ASCENT_STYLE_LABELS[s].desc}>
                <span>{s}</span>
                <strong>{stats.styleBreakdown[s] ?? 0}</strong>
              </span>
            ))}
          </div>
        </div>

        {/* Log Ascent Form */}
        <form className="sheet-card form-stack" onSubmit={handleSubmit} data-testid="logbook-ascent-form">
          <h2 className="section-heading">Zaloguj nowe przejście</h2>

          {error && <div className="error-inline">{error}</div>}

          <label className="field-group">
            <span className="field-label">Droga lub boulder</span>
            <select
              className="select"
              value={routeId}
              onChange={(e) => handleRouteChange(e.target.value)}
            >
              {routes.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} — {r.cragName} ({r.gradePl})
                </option>
              ))}
            </select>
          </label>

          <div className="form-grid-2">
            <label className="field-group">
              <span className="field-label">Styl</span>
              <select
                className="select"
                value={style}
                onChange={(e) => setStyle(e.target.value as AscentStyle)}
              >
                {STYLES.map((s) => (
                  <option key={s} value={s}>
                    {s} — {ASCENT_STYLE_LABELS[s].full}
                  </option>
                ))}
              </select>
            </label>

            <label className="field-group">
              <span className="field-label">Próby</span>
              <input
                className="input"
                type="number"
                min={1}
                max={99}
                value={style === 'OS' || style === 'Flash' ? 1 : attempts}
                disabled={style === 'OS' || style === 'Flash'}
                onChange={(e) => setAttempts(Number(e.target.value))}
              />
            </label>
          </div>

          <div className="form-grid-3">
            <label className="field-group">
              <span className="field-label">Data</span>
              <input
                className="input"
                type="date"
                value={climbedAt}
                onChange={(e) => setClimbedAt(e.target.value)}
                required
              />
            </label>

            <label className="field-group">
              <span className="field-label">Odczuta wycena</span>
              <select
                className="select"
                value={perceivedGrade}
                onChange={(e) => setPerceivedGrade(e.target.value)}
              >
                {KURTYKA_GRADES.map((g) => (
                  <option key={g.pl} value={g.pl}>
                    {g.pl}
                  </option>
                ))}
              </select>
            </label>

            <label className="field-group">
              <span className="field-label">Ocena (1–5)</span>
              <select
                className="select"
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} / 5
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="field-group">
            <span className="field-label">Notatka z przejścia</span>
            <input
              className="input"
              placeholder="Warun, użyty patent, kluczowa wpinka..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </label>

          <button type="submit" className="btn btn-pine" disabled={saving}>
            {saving ? 'Zapisywanie...' : 'Dodaj do dziennika'}
          </button>
        </form>
      </div>

      {/* Ascents Table */}
      <div className="sheet-card">
        <div className="section-bar" style={{ marginBottom: '0.75rem' }}>
          <h2 className="section-heading">Historia przejść ({ascents.length})</h2>
        </div>

        {ascents.length === 0 ? (
          <p style={{ color: 'var(--ink-secondary)', margin: 0 }}>
            Brak wpisów dla profilu {currentUser.displayName}.
          </p>
        ) : (
          <table className="ascent-table">
            <thead>
              <tr>
                <th>Data</th>
                <th>Droga i rejon</th>
                <th>Wycena</th>
                <th>Styl</th>
                <th>Ocena</th>
                <th>Notatki</th>
                <th aria-label="Akcje" />
              </tr>
            </thead>
            <tbody>
              {ascents.map((ascent) => (
                <tr key={ascent.id}>
                  <td className="mono-metric" style={{ whiteSpace: 'nowrap' }}>
                    {formatPolishDate(ascent.climbedAt)}
                  </td>
                  <td>
                    <button
                      type="button"
                      className="beta-title-btn"
                      onClick={() => onOpenRoute(ascent.routeId)}
                    >
                      {ascent.routeName}
                    </button>
                    <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
                      {ascent.cragName}
                    </div>
                  </td>
                  <td className="mono-metric" style={{ whiteSpace: 'nowrap' }}>
                    <strong>{ascent.routeGradePl}</strong>
                    {ascent.perceivedGrade && ascent.perceivedGrade !== ascent.routeGradePl && (
                      <span style={{ color: 'var(--ink-muted)' }}> (odcz. {ascent.perceivedGrade})</span>
                    )}
                  </td>
                  <td>
                    <span className={`ascent-style-badge style-${ascent.style}`}>
                      {ascent.style}
                    </span>
                    <div style={{ fontSize: '0.74rem', color: 'var(--ink-muted)', marginTop: 2 }}>
                      {ascent.attempts} {ascent.attempts === 1 ? 'próba' : 'próby'}
                    </div>
                  </td>
                  <td className="mono-metric">{ascent.rating}/5</td>
                  <td style={{ maxWidth: 260, color: 'var(--ink-secondary)' }}>
                    {ascent.notes || '–'}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    {ascent.userId === currentUser.id && (
                      <button
                        type="button"
                        className="btn btn-danger-ghost"
                        onClick={() => void onDeleteAscent(ascent.id)}
                        aria-label={`Usuń przejście ${ascent.routeName}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
};
