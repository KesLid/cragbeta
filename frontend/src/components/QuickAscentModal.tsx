import React, { useState } from 'react';
import { X } from 'lucide-react';
import type { AscentStyle, CreateAscentInput, Route } from '../types';
import { ASCENT_STYLE_LABELS, KURTYKA_GRADES } from '../utils/grades';

interface QuickAscentModalProps {
  route: Route;
  onClose: () => void;
  onSubmit: (input: CreateAscentInput) => Promise<void>;
}

const STYLES: AscentStyle[] = ['OS', 'Flash', 'RP', 'PP', 'TR'];

export const QuickAscentModal: React.FC<QuickAscentModalProps> = ({
  route,
  onClose,
  onSubmit,
}) => {
  const [style, setStyle] = useState<AscentStyle>('RP');
  const [attempts, setAttempts] = useState<number>(1);
  const [climbedAt, setClimbedAt] = useState<string>(new Date().toISOString().slice(0, 10));
  const [perceivedGrade, setPerceivedGrade] = useState<string>(route.gradePl);
  const [rating, setRating] = useState<number>(5);
  const [notes, setNotes] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await onSubmit({
        routeId: route.id,
        style,
        attempts: style === 'OS' || style === 'Flash' ? 1 : attempts,
        climbedAt,
        perceivedGrade,
        rating,
        notes,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nie udało się zapisać przejścia.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="ascent-modal-title">
      <div className="modal-sheet">
        <div className="modal-header">
          <div>
            <h2 id="ascent-modal-title" className="modal-title">
              Zaloguj przejście
            </h2>
            <div style={{ fontSize: '0.84rem', color: 'var(--ink-secondary)' }}>
              {route.name} · {route.cragName} ({route.gradePl})
            </div>
          </div>
          <button type="button" className="btn btn-ghost" onClick={onClose} aria-label="Zamknij okno">
            <X size={18} />
          </button>
        </div>

        <form className="form-stack" onSubmit={handleSubmit}>
          {error && <div className="error-inline">{error}</div>}

          <div className="form-grid-2">
            <label className="field-group">
              <span className="field-label">Styl przejścia</span>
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
              <span className="field-label">Liczba prób</span>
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
              <span className="field-label">Data przejścia</span>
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
                    {g.pl} ({g.fr})
                  </option>
                ))}
              </select>
            </label>

            <label className="field-group">
              <span className="field-label">Ocena drogi (1–5)</span>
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
            <span className="field-label">Notatka (warun, sprzęt, wrażenia)</span>
            <textarea
              className="textarea"
              placeholder="Np. Świetne tarcie rano, przydał się dłuższy ekspres na 4. wpince..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </label>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Anuluj
            </button>
            <button type="submit" className="btn btn-pine" disabled={saving}>
              {saving ? 'Zapisywanie...' : 'Zapisz przejście'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
