import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Search, X } from 'lucide-react';
import {
  GRADE_CONVERSION_TABLE,
  GRADE_SYSTEM_LABELS,
  convertGrade,
  searchGrades,
  type GradeConversionRow,
  type GradeSystem,
} from '../utils/gradeConverter';

interface GradeConverterModalProps {
  onClose: () => void;
}

const SYSTEMS: GradeSystem[] = ['kurtyka', 'french', 'uiaa', 'yds', 'font'];

export const GradeConverterModal: React.FC<GradeConverterModalProps> = ({ onClose }) => {
  const [activeSystem, setActiveSystem] = useState<GradeSystem>('kurtyka');
  const [selectedId, setSelectedId] = useState<string>('g-vi-3');
  const [searchQuery, setSearchQuery] = useState('');

  const selectedRow: GradeConversionRow =
    GRADE_CONVERSION_TABLE.find((r) => r.id === selectedId) ?? GRADE_CONVERSION_TABLE[10];

  const uniqueOptionsForSystem = useMemo(() => {
    const seen = new Set<string>();
    const options: { id: string; label: string }[] = [];
    for (const row of GRADE_CONVERSION_TABLE) {
      const val = row[activeSystem];
      if (!seen.has(val)) {
        seen.add(val);
        options.push({ id: row.id, label: val });
      }
    }
    return options;
  }, [activeSystem]);

  const filteredTable = useMemo(() => searchGrades(searchQuery), [searchQuery]);

  const handleGradeSelect = (value: string) => {
    const matched = convertGrade(activeSystem, value);
    if (matched) {
      setSelectedId(matched.id);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="grade-converter-title"
      data-testid="grade-converter-modal"
    >
      <div className="modal-sheet modal-sheet-wide">
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ArrowLeftRight size={18} color="#C85A32" />
            <div>
              <h2 id="grade-converter-title" className="modal-title">
                Konwerter wycen wspinaczkowych
              </h2>
              <div style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
                Skala Kurtyki (PL) · Francuska · UIAA · YDS · Fontainebleau
              </div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={onClose}
            aria-label="Zamknij konwerter"
          >
            <X size={18} />
          </button>
        </div>

        {/* Interactive Converter Controls */}
        <div className="converter-controls">
          <label className="field-group">
            <span className="field-label">Skala źródłowa</span>
            <select
              className="select"
              value={activeSystem}
              onChange={(e) => setActiveSystem(e.target.value as GradeSystem)}
              data-testid="converter-system-select"
            >
              {SYSTEMS.map((sys) => (
                <option key={sys} value={sys}>
                  {GRADE_SYSTEM_LABELS[sys].name}
                </option>
              ))}
            </select>
          </label>

          <label className="field-group">
            <span className="field-label">Wycena</span>
            <select
              className="select mono-metric"
              value={selectedRow[activeSystem]}
              onChange={(e) => handleGradeSelect(e.target.value)}
              data-testid="converter-grade-select"
            >
              {uniqueOptionsForSystem.map((opt) => (
                <option key={opt.id} value={opt.label}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* 5-Scale Instant Readout */}
        <div className="converter-readout-grid" data-testid="converter-readout">
          {SYSTEMS.map((sys) => (
            <div
              key={sys}
              className={`converter-tile ${sys === activeSystem ? 'active' : ''}`}
            >
              <span className="converter-tile-label">{GRADE_SYSTEM_LABELS[sys].short}</span>
              <strong className="converter-tile-val" data-testid={`converter-val-${sys}`}>
                {selectedRow[sys]}
              </strong>
            </div>
          ))}
        </div>

        {/* Polish Level Description */}
        <div className="converter-level-banner">
          <span className="tag-chip style-boulder" data-testid="converter-level-badge">
            {selectedRow.levelPl}
          </span>
          <span>{selectedRow.summaryPl}</span>
        </div>

        {/* Searchable & Clickable Comparison Table */}
        <div style={{ marginTop: '1rem' }}>
          <div className="search-wrap" style={{ marginBottom: '0.6rem' }}>
            <Search size={14} />
            <input
              className="input"
              type="search"
              placeholder="Szukaj w tabeli (np. VI.4, 7a+, 5.12a, Zaawansowany)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              data-testid="converter-search-input"
            />
          </div>

          <div className="converter-table-wrap">
            <table className="converter-table">
              <thead>
                <tr>
                  <th>Kurtyka</th>
                  <th>Fr (Sport)</th>
                  <th>UIAA</th>
                  <th>YDS</th>
                  <th>Font</th>
                  <th>Poziom</th>
                </tr>
              </thead>
              <tbody>
                {filteredTable.map((row) => {
                  const isSelected = row.id === selectedRow.id;
                  return (
                    <tr
                      key={row.id}
                      className={isSelected ? 'selected' : ''}
                      onClick={() => setSelectedId(row.id)}
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedId(row.id);
                        }
                      }}
                    >
                      <td className="mono-metric">
                        <strong>{row.kurtyka}</strong>
                      </td>
                      <td className="mono-metric">{row.french}</td>
                      <td className="mono-metric">{row.uiaa}</td>
                      <td className="mono-metric">{row.yds}</td>
                      <td className="mono-metric">{row.font}</td>
                      <td>{row.levelPl}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
