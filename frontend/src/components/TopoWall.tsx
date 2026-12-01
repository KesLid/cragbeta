import React from 'react';
import type { BetaStep, LimbType, RouteStyle } from '../types';
import { LIMB_META } from '../utils/grades';

interface TopoWallProps {
  routeName: string;
  routeStyle: RouteStyle;
  wallPreset: string;
  steps: BetaStep[];
  activeStepNumber: number | null;
  onSelectStep: (stepNumber: number) => void;
  composerMode?: boolean;
  onAddHold?: (holdX: number, holdY: number) => void;
  boltsCount?: number;
}

function getWallPalette(wallPreset: string): {
  sky: string;
  base: string;
  mid: string;
  highlight: string;
  crack: string;
} {
  switch (wallPreset) {
    case 'granite_crack':
      return {
        sky: '#32383F',
        base: '#5C6168',
        mid: '#4C5158',
        highlight: '#757B82',
        crack: '#1E2125',
      };
    case 'sandstone_boulder':
      return {
        sky: '#2B2A28',
        base: '#7F6851',
        mid: '#6A5541',
        highlight: '#9A8168',
        crack: '#3A2C1E',
      };
    case 'limestone_overhang':
      return {
        sky: '#262B30',
        base: '#6C6962',
        mid: '#57544D',
        highlight: '#8A867D',
        crack: '#2C2A27',
      };
    case 'limestone_slab':
    default:
      return {
        sky: '#2A3035',
        base: '#7A776E',
        mid: '#66635B',
        highlight: '#969288',
        crack: '#36342F',
      };
  }
}

export const TopoWall: React.FC<TopoWallProps> = ({
  routeName,
  routeStyle,
  wallPreset,
  steps,
  activeStepNumber,
  onSelectStep,
  composerMode = false,
  onAddHold,
  boltsCount = 0,
}) => {
  const palette = getWallPalette(wallPreset);
  const sortedSteps = [...steps].sort((a, b) => a.stepNumber - b.stepNumber);
  const activeStep =
    sortedSteps.find((s) => s.stepNumber === activeStepNumber) ?? sortedSteps[0] ?? null;

  const handleSvgClick = (event: React.MouseEvent<SVGSVGElement>) => {
    if (!composerMode || !onAddHold) return;
    const target = event.target as Element;
    if (target.closest('[data-hold-marker="true"]')) {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const rawX = ((event.clientX - rect.left) / rect.width) * 100;
    const rawY = ((event.clientY - rect.top) / rect.height) * 100;
    const clampedX = Math.min(95, Math.max(5, Math.round(rawX)));
    const clampedY = Math.min(95, Math.max(5, Math.round(rawY)));
    onAddHold(clampedX, clampedY);
  };

  const pathPoints = sortedSteps.map((s) => `${s.holdX},${s.holdY}`).join(' ');

  // Generate decorative bolt hangers for sport routes
  const visibleBolts =
    routeStyle === 'sport' ? Math.min(Math.max(boltsCount, 4), 7) : 0;

  return (
    <div className="topo-panel" data-testid="topo-wall-panel">
      <div className="topo-panel-header">
        <div>
          <h3 className="topo-panel-title">
            {composerMode ? 'Edytor schematu ściany (kliknij skałę)' : 'Interaktywny schemat ściany'}
          </h3>
        </div>
        <span className="mono-metric">
          {sortedSteps.length}{' '}
          {sortedSteps.length === 1
            ? 'ruch'
            : sortedSteps.length >= 2 && sortedSteps.length <= 4
              ? 'ruchy'
              : 'ruchów'}
        </span>
      </div>

      <div className="topo-canvas-wrap">
        <svg
          viewBox="0 0 100 100"
          role="img"
          aria-label={`Schemat ściany dla drogi ${routeName}`}
          data-testid="topo-wall-svg"
          className={`topo-svg ${composerMode ? 'composer-active' : ''}`}
          onClick={handleSvgClick}
        >
          <defs>
            <linearGradient id="rockFaceGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={palette.highlight} />
              <stop offset="55%" stopColor={palette.base} />
              <stop offset="100%" stopColor={palette.mid} />
            </linearGradient>
            <filter id="holdShadow" x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="0" dy="0.8" stdDeviation="0.9" floodColor="#0F1113" floodOpacity="0.55" />
            </filter>
          </defs>

          {/* Sky / backing */}
          <rect x="0" y="0" width="100" height="100" fill={palette.sky} />

          {/* Rock silhouette */}
          <polygon
            points="6,100 9,14 26,6 54,4 82,9 94,22 95,100"
            fill="url(#rockFaceGrad)"
          />

          {/* Geological strata & facets based on preset */}
          {wallPreset === 'granite_crack' ? (
            <>
              <polygon points="9,14 48,10 51,100 6,100" fill={palette.mid} opacity="0.45" />
              <path
                d="M49 7 L47 26 L51 44 L48 63 L50 82 L49 100"
                fill="none"
                stroke={palette.crack}
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <path
                d="M49 7 L47 26 L51 44 L48 63 L50 82 L49 100"
                fill="none"
                stroke="#D8D1C3"
                strokeWidth="0.3"
                opacity="0.4"
              />
              <path
                d="M18 32 L38 29 M61 48 L84 43 M22 72 L40 69"
                stroke={palette.crack}
                strokeWidth="0.55"
                opacity="0.5"
              />
            </>
          ) : wallPreset === 'limestone_overhang' ? (
            <>
              {/* Overhang roof lip shadow */}
              <polygon points="10,48 34,42 74,46 94,54 94,65 10,60" fill={palette.crack} opacity="0.42" />
              <path
                d="M10 49 Q42 41 93 52"
                fill="none"
                stroke="#E8E1D3"
                strokeWidth="0.65"
                opacity="0.45"
              />
              <path
                d="M14 28 Q45 24 85 30 M16 76 Q50 71 88 79"
                fill="none"
                stroke={palette.crack}
                strokeWidth="0.5"
                opacity="0.4"
              />
            </>
          ) : wallPreset === 'sandstone_boulder' ? (
            <>
              <ellipse cx="52" cy="54" rx="40" ry="38" fill={palette.mid} opacity="0.32" />
              <path
                d="M22 88 Q36 56 47 20 M78 88 Q67 52 57 18"
                fill="none"
                stroke={palette.crack}
                strokeWidth="0.7"
                opacity="0.42"
              />
              {/* Crashpad base */}
              <rect x="20" y="92" width="60" height="6" rx="1.5" fill="#2F5D50" opacity="0.88" />
              <line x1="50" y1="92" x2="50" y2="98" stroke="#1C1F22" strokeWidth="0.6" />
            </>
          ) : (
            <>
              {/* Limestone slab contour lines */}
              <path
                d="M12 24 Q45 19 88 26 M11 44 Q52 38 91 47 M10 66 Q48 61 92 69 M9 84 Q50 81 93 87"
                fill="none"
                stroke={palette.crack}
                strokeWidth="0.5"
                opacity="0.35"
              />
              <ellipse cx="44" cy="50" rx="18" ry="12" fill={palette.highlight} opacity="0.22" />
              <ellipse cx="62" cy="70" rx="14" ry="9" fill={palette.crack} opacity="0.16" />
            </>
          )}

          {/* Subtle chalk smudges near holds */}
          {sortedSteps.map((step) => (
            <circle
              key={`chalk-${step.stepNumber}`}
              cx={step.holdX}
              cy={step.holdY}
              r="5.2"
              fill="#F6F3EC"
              opacity="0.14"
              pointerEvents="none"
            />
          ))}

          {/* Sport route anchor & bolts */}
          {routeStyle === 'sport' && (
            <g opacity="0.72" pointerEvents="none">
              {/* Top anchor */}
              <circle cx="50" cy="11" r="1.4" fill="none" stroke="#F6F3EC" strokeWidth="0.6" />
              <circle cx="53.5" cy="11" r="1.4" fill="none" stroke="#F6F3EC" strokeWidth="0.6" />
              {Array.from({ length: visibleBolts }).map((_, i) => {
                const y = 84 - i * (64 / Math.max(visibleBolts - 1, 1));
                const x = 51 + Math.sin(i * 1.4) * 5;
                return (
                  <g key={`bolt-${i}`} transform={`translate(${x}, ${y})`}>
                    <circle cx="0" cy="0" r="0.85" fill="#E6E0D3" />
                    <line x1="-1.3" y1="0" x2="1.3" y2="0" stroke="#1C1F22" strokeWidth="0.35" />
                  </g>
                );
              })}
            </g>
          )}

          {/* Sequence path connecting numbered holds */}
          {sortedSteps.length > 1 && (
            <>
              <polyline
                points={pathPoints}
                fill="none"
                stroke="#1C1F22"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.5"
                pointerEvents="none"
              />
              <polyline
                points={pathPoints}
                fill="none"
                stroke="#F6F3EC"
                strokeWidth="0.9"
                strokeDasharray="2.2 1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.95"
                pointerEvents="none"
              />
            </>
          )}

          {/* Interactive Hold Markers */}
          {sortedSteps.map((step) => {
            const limbInfo = LIMB_META[step.limb as LimbType] ?? LIMB_META.LH;
            const isActive = activeStep?.stepNumber === step.stepNumber;
            return (
              <g
                key={`hold-${step.stepNumber}`}
                data-hold-marker="true"
                data-testid={`topo-hold-${step.stepNumber}`}
                transform={`translate(${step.holdX}, ${step.holdY})`}
                role="button"
                tabIndex={0}
                aria-label={`Ruch ${step.stepNumber}: ${limbInfo.label}, ${step.holdType}`}
                style={{ cursor: 'pointer' }}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectStep(step.stepNumber);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectStep(step.stepNumber);
                  }
                }}
              >
                {isActive && (
                  <circle
                    cx="0"
                    cy="0"
                    r="6.2"
                    fill="none"
                    stroke="#FFFDF9"
                    strokeWidth="0.9"
                    strokeDasharray="1.8 1.2"
                  />
                )}
                <circle
                  cx="0"
                  cy="0"
                  r={isActive ? 4.3 : 3.5}
                  fill={limbInfo.color}
                  stroke="#FFFDF9"
                  strokeWidth={isActive ? 0.95 : 0.65}
                  filter="url(#holdShadow)"
                />
                <text
                  x="0"
                  y="0.35"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill="#FFFDF9"
                  fontSize={isActive ? '3.3' : '2.9'}
                  fontWeight="700"
                  fontFamily="JetBrains Mono, monospace"
                  pointerEvents="none"
                >
                  {step.stepNumber}
                </text>
              </g>
            );
          })}
        </svg>

        {composerMode && (
          <div className="topo-composer-hint">
            <span>Kliknij dowolny punkt na ścianie, aby dodać kolejny numerowany chwyt.</span>
            <span className="mono-metric">0–100</span>
          </div>
        )}
      </div>

      {/* Selected Hold Callout */}
      <div className="topo-step-callout" data-testid="topo-step-callout">
        {activeStep ? (
          <>
            <div className="topo-step-callout-head">
              <span
                className="limb-pill"
                style={{
                  backgroundColor:
                    (LIMB_META[activeStep.limb as LimbType] ?? LIMB_META.LH).color,
                }}
              >
                #{activeStep.stepNumber} · {(LIMB_META[activeStep.limb as LimbType] ?? LIMB_META.LH).label}
              </span>
              <span className="tag-chip">{activeStep.holdType}</span>
              <span className="mono-metric" style={{ marginLeft: 'auto', color: 'var(--ink-muted)' }}>
                X:{activeStep.holdX} Y:{activeStep.holdY}
              </span>
            </div>
            <p style={{ margin: 0, fontSize: '0.9rem' }}>
              {activeStep.description || 'Brak opisu dla tego ruchu.'}
            </p>
          </>
        ) : (
          <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
            {composerMode
              ? 'Kliknij na schemacie ściany powyżej, aby postawić pierwszy chwyt swojej bety.'
              : 'Brak zaznaczonych chwytów. Dodaj pierwszą betę dla tej drogi!'}
          </p>
        )}
      </div>

      {/* Limb Color Legend */}
      <div className="topo-legend" aria-label="Legenda oznaczeń kończyn">
        {(Object.keys(LIMB_META) as LimbType[]).map((key) => (
          <span key={key} className="legend-item">
            <span className="legend-swatch" style={{ backgroundColor: LIMB_META[key].color }} />
            <span>
              <strong>{LIMB_META[key].short}</strong> {LIMB_META[key].label}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
};
