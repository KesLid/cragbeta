import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  CloudSun,
  MapPin,
  MessageSquare,
  Plus,
  Star,
  ThumbsUp,
  Trash2,
} from 'lucide-react';
import type {
  BetaGuide,
  BetaStep,
  Comment,
  CragCondition,
  CreateAscentInput,
  CreateBetaInput,
  LimbType,
  Route,
  UserProject,
} from '../types';
import {
  CROWD_META,
  FRICTION_META,
  HOLD_TYPES,
  LIMB_META,
  PROJECT_STATUS_META,
  ROCK_STATUS_META,
  ROUTE_STYLE_LABELS,
  formatApeIndex,
  formatPolishDate,
} from '../utils/grades';
import { TopoWall } from './TopoWall';
import { QuickAscentModal } from './QuickAscentModal';

interface RouteDetailViewProps {
  route: Route;
  betas: BetaGuide[];
  onBack: () => void;
  onCreateBeta: (routeId: string, input: CreateBetaInput) => Promise<BetaGuide>;
  onToggleVote: (betaId: string) => Promise<BetaGuide>;
  onLoadComments: (betaId: string) => Promise<Comment[]>;
  onAddComment: (betaId: string, body: string) => Promise<Comment>;
  onLogAscent: (input: CreateAscentInput) => Promise<void>;
  project?: UserProject | null;
  onToggleProject?: (route: Route) => Promise<void>;
  latestCondition?: CragCondition | null;
  onOpenConditions?: () => void;
}

const SUGGESTED_TAGS = [
  'wysoki zasięg',
  'niski wzrost',
  'dynamicznie',
  'statycznie',
  'podhaczenie pięty',
  'toe-hook',
  'kompresja',
  'balans na tarciu',
];

export const RouteDetailView: React.FC<RouteDetailViewProps> = ({
  route,
  betas,
  onBack,
  onCreateBeta,
  onToggleVote,
  onLoadComments,
  onAddComment,
  onLogAscent,
  project = null,
  onToggleProject,
  latestCondition = null,
  onOpenConditions,
}) => {
  const [selectedBetaId, setSelectedBetaId] = useState<string | null>(betas[0]?.id ?? null);
  const [activeStepNumber, setActiveStepNumber] = useState<number | null>(
    betas[0]?.steps[0]?.stepNumber ?? null,
  );
  const [composerOpen, setComposerOpen] = useState(false);
  const [ascentModalOpen, setAscentModalOpen] = useState(false);

  // Comments state keyed by betaId
  const [openCommentsBetaId, setOpenCommentsBetaId] = useState<string | null>(null);
  const [commentsMap, setCommentsMap] = useState<Record<string, Comment[]>>({});
  const [commentDraft, setCommentDraft] = useState('');
  const [commentError, setCommentError] = useState<string | null>(null);

  // Composer form state
  const [draftTitle, setDraftTitle] = useState('');
  const [draftSummary, setDraftSummary] = useState('');
  const [draftTags, setDraftTags] = useState<string[]>(['podhaczenie pięty']);
  const [customTag, setCustomTag] = useState('');
  const [draftSteps, setDraftSteps] = useState<BetaStep[]>([]);
  const [composerLimb, setComposerLimb] = useState<LimbType>('LH');
  const [composerHoldType, setComposerHoldType] = useState<string>('krawądka');
  const [composerError, setComposerError] = useState<string | null>(null);
  const [submittingBeta, setSubmittingBeta] = useState(false);

  useEffect(() => {
    if (!betas.length) {
      setSelectedBetaId(null);
      setActiveStepNumber(null);
      return;
    }
    const exists = betas.some((b) => b.id === selectedBetaId);
    if (!exists) {
      setSelectedBetaId(betas[0].id);
      setActiveStepNumber(betas[0].steps[0]?.stepNumber ?? null);
    }
  }, [betas, selectedBetaId]);

  const selectedBeta = betas.find((b) => b.id === selectedBetaId) ?? betas[0] ?? null;

  const displayedSteps = composerOpen ? draftSteps : selectedBeta?.steps ?? [];

  const handleSelectBeta = (beta: BetaGuide) => {
    setComposerOpen(false);
    setSelectedBetaId(beta.id);
    setActiveStepNumber(beta.steps[0]?.stepNumber ?? null);
  };

  const handleToggleComposer = () => {
    setComposerError(null);
    if (!composerOpen) {
      setComposerOpen(true);
      setActiveStepNumber(draftSteps[draftSteps.length - 1]?.stepNumber ?? null);
    } else {
      setComposerOpen(false);
      setActiveStepNumber(selectedBeta?.steps[0]?.stepNumber ?? null);
    }
  };

  const handleAddHoldOnWall = (holdX: number, holdY: number) => {
    const nextNum = draftSteps.length + 1;
    const newStep: BetaStep = {
      stepNumber: nextNum,
      holdX,
      holdY,
      limb: composerLimb,
      holdType: composerHoldType,
      description: '',
    };
    setDraftSteps((prev) => [...prev, newStep]);
    setActiveStepNumber(nextNum);
    setComposerError(null);
  };

  const handleUpdateDraftStep = (stepNumber: number, patch: Partial<BetaStep>) => {
    setDraftSteps((prev) =>
      prev.map((step) => (step.stepNumber === stepNumber ? { ...step, ...patch } : step)),
    );
  };

  const handleRemoveDraftStep = (stepNumber: number) => {
    setDraftSteps((prev) => {
      const filtered = prev
        .filter((s) => s.stepNumber !== stepNumber)
        .map((s, idx) => ({ ...s, stepNumber: idx + 1 }));
      setActiveStepNumber(filtered[filtered.length - 1]?.stepNumber ?? null);
      return filtered;
    });
  };

  const handleToggleTag = (tag: string) => {
    setDraftTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const handleAddCustomTag = () => {
    const trimmed = customTag.trim().toLowerCase();
    if (!trimmed) return;
    if (!draftTags.includes(trimmed)) {
      setDraftTags((prev) => [...prev, trimmed]);
    }
    setCustomTag('');
  };

  const handlePublishBeta = async (e: React.FormEvent) => {
    e.preventDefault();
    setComposerError(null);
    if (!draftTitle.trim()) {
      setComposerError('Wpisz krótki tytuł patentu.');
      return;
    }
    if (draftSteps.length === 0) {
      setComposerError('Kliknij na schemacie ściany, aby dodać przynajmniej jeden chwyt.');
      return;
    }

    setSubmittingBeta(true);
    try {
      const created = await onCreateBeta(route.id, {
        title: draftTitle,
        summary: draftSummary,
        keyTags: draftTags,
        steps: draftSteps.map((s) => ({
          ...s,
          description:
            s.description.trim() ||
            `${LIMB_META[s.limb].label} na ${s.holdType} (krok ${s.stepNumber}).`,
        })),
      });
      setDraftTitle('');
      setDraftSummary('');
      setDraftSteps([]);
      setComposerOpen(false);
      setSelectedBetaId(created.id);
      setActiveStepNumber(created.steps[0]?.stepNumber ?? null);
    } catch (err) {
      setComposerError(err instanceof Error ? err.message : 'Nie udało się opublikować bety.');
    } finally {
      setSubmittingBeta(false);
    }
  };

  const handleToggleComments = async (betaId: string) => {
    setCommentError(null);
    if (openCommentsBetaId === betaId) {
      setOpenCommentsBetaId(null);
      return;
    }
    setOpenCommentsBetaId(betaId);
    const list = await onLoadComments(betaId);
    setCommentsMap((prev) => ({ ...prev, [betaId]: list }));
  };

  const handleSubmitComment = async (e: React.FormEvent, betaId: string) => {
    e.preventDefault();
    setCommentError(null);
    if (!commentDraft.trim()) {
      setCommentError('Wpisz treść komentarza.');
      return;
    }
    try {
      const added = await onAddComment(betaId, commentDraft);
      setCommentsMap((prev) => ({
        ...prev,
        [betaId]: [...(prev[betaId] ?? []), added],
      }));
      setCommentDraft('');
    } catch (err) {
      setCommentError(err instanceof Error ? err.message : 'Nie udało się dodać komentarza.');
    }
  };

  return (
    <section aria-label="Szczegóły drogi">
      <div className="detail-topbar">
        <button type="button" className="btn btn-secondary btn-sm" onClick={onBack}>
          <ArrowLeft size={15} />
          <span>Wróć do listy dróg</span>
        </button>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {onToggleProject && (
            <button
              type="button"
              className={`btn btn-sm ${project ? 'btn-secondary' : 'btn-secondary'}`}
              onClick={() => void onToggleProject(route)}
              data-testid="detail-project-toggle-btn"
            >
              {project ? <BookmarkCheck size={15} color="#2F5D50" /> : <Bookmark size={15} />}
              <span>
                {project
                  ? `W projektach · ${PROJECT_STATUS_META[project.status].label}`
                  : 'Dodaj do projektów'}
              </span>
            </button>
          )}
          <button
            type="button"
            className="btn btn-pine btn-sm"
            onClick={() => setAscentModalOpen(true)}
          >
            <CheckCircle2 size={15} />
            <span>Zaloguj przejście</span>
          </button>
          <button
            type="button"
            className={`btn btn-sm ${composerOpen ? 'btn-secondary' : 'btn-primary'}`}
            onClick={handleToggleComposer}
            data-testid="toggle-beta-composer-btn"
          >
            <Plus size={15} />
            <span>{composerOpen ? 'Anuluj tworzenie bety' : 'Dodaj swoją betę'}</span>
          </button>
        </div>
      </div>

      {/* Route Summary Sheet */}
      <div className="detail-header-card">
        <div style={{ flex: 1, minWidth: 240 }}>
          <h1 className="detail-route-name">{route.name}</h1>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center', marginBottom: '0.55rem' }}>
            <span className="route-crag">
              <MapPin size={14} />
              <strong>{route.cragName}</strong>
            </span>
            <span className={`tag-chip style-${route.style}`}>
              {ROUTE_STYLE_LABELS[route.style]}
            </span>
            <span className="tag-chip">{route.rockType}</span>
            <span className="mono-metric">{route.lengthMeters} m</span>
            {route.style === 'sport' && (
              <span className="mono-metric">{route.boltsCount} przelotów</span>
            )}
            <span className="mono-metric" style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
              <Star size={13} fill="#C85A32" stroke="#C85A32" />
              {route.avgRating > 0 ? route.avgRating.toFixed(1) : 'Brak'}
            </span>
          </div>
          <p style={{ margin: 0, color: 'var(--ink-secondary)', maxWidth: '68ch' }}>
            {route.description}
          </p>

          {latestCondition && (
            <div className="detail-condition-badge" data-testid="route-detail-condition-badge">
              <span className={`rock-status-pill tone-${latestCondition.rockStatus}`}>
                <CloudSun size={13} />
                <span>{ROCK_STATUS_META[latestCondition.rockStatus].label}</span>
              </span>
              <span>
                Tarcie: <strong>{FRICTION_META[latestCondition.friction].label}</strong>
              </span>
              <span className="mono-metric">{latestCondition.temperatureC}°C</span>
              <span>Tłok: {CROWD_META[latestCondition.crowdLevel].label}</span>
              {onOpenConditions && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  style={{ padding: '0.15rem 0.45rem' }}
                  onClick={onOpenConditions}
                >
                  Warunki w rejonie
                </button>
              )}
            </div>
          )}
        </div>

        <div className="grade-stamp" style={{ padding: '0.45rem 0.75rem' }}>
          <span className="grade-pl" style={{ fontSize: '1.25rem' }}>
            {route.gradePl}
          </span>
          <span className="grade-fr" style={{ fontSize: '0.82rem' }}>
            {route.gradeFr}
          </span>
        </div>
      </div>

      {/* Main Split: Interactive TopoWall + Community Betas / Composer */}
      <div className="detail-workspace">
        <div>
          <TopoWall
            routeName={route.name}
            routeStyle={route.style}
            wallPreset={route.wallPreset}
            steps={displayedSteps}
            activeStepNumber={activeStepNumber}
            onSelectStep={setActiveStepNumber}
            composerMode={composerOpen}
            onAddHold={handleAddHoldOnWall}
            boltsCount={route.boltsCount}
          />

          {/* Step-by-step sequence list synced with TopoWall */}
          {!composerOpen && selectedBeta && (
            <div className="sheet-card" style={{ marginTop: '1rem' }}>
              <div className="section-bar">
                <h3 className="section-heading">Sekwencja ruchów: {selectedBeta.title}</h3>
                <span className="mono-metric" style={{ color: 'var(--ink-secondary)' }}>
                  {selectedBeta.userHeightCm} cm · ape {formatApeIndex(selectedBeta.userApeIndexCm)}
                </span>
              </div>
              <p style={{ margin: '0.4rem 0 0', fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
                {selectedBeta.summary}
              </p>
              <ol className="steps-list">
                {selectedBeta.steps.map((step) => {
                  const meta = LIMB_META[step.limb] ?? LIMB_META.LH;
                  const isActive = activeStepNumber === step.stepNumber;
                  return (
                    <li key={step.stepNumber}>
                      <button
                        type="button"
                        className={`step-row ${isActive ? 'active' : ''}`}
                        onClick={() => setActiveStepNumber(step.stepNumber)}
                      >
                        <span className="step-badge" style={{ backgroundColor: meta.color }}>
                          {step.stepNumber}
                        </span>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center' }}>
                            <strong style={{ fontSize: '0.84rem' }}>{meta.label}</strong>
                            <span className="tag-chip">{step.holdType}</span>
                          </div>
                          <div style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)', marginTop: 2 }}>
                            {step.description}
                          </div>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
          )}
        </div>

        {/* Right Column: Beta Composer or Community Beta List */}
        <div className="beta-column">
          {composerOpen && (
            <form className="composer-card" onSubmit={handlePublishBeta} data-testid="beta-composer-form">
              <div className="section-bar">
                <h2 className="section-heading">Nowa beta na ścianie</h2>
                <span className="mono-metric">{draftSteps.length} chwytów</span>
              </div>

              {composerError && <div className="error-inline">{composerError}</div>}

              <label className="field-group">
                <span className="field-label">Tytuł patentu</span>
                <input
                  className="input"
                  placeholder="Np. Statyczne wyjście z wysoką piętą"
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  required
                />
              </label>

              <label className="field-group">
                <span className="field-label">Krótkie podsumowanie sekwencji</span>
                <textarea
                  className="textarea"
                  placeholder="Dla kogo sprawdza się ta beta i na co zwrócić uwagę w cruxie..."
                  value={draftSummary}
                  onChange={(e) => setDraftSummary(e.target.value)}
                />
              </label>

              {/* Default limb & holdType for next click on wall */}
              <div className="form-grid-2">
                <label className="field-group">
                  <span className="field-label">Domyślna kończyna kolejnego kliknięcia</span>
                  <select
                    className="select"
                    value={composerLimb}
                    onChange={(e) => setComposerLimb(e.target.value as LimbType)}
                  >
                    {(Object.keys(LIMB_META) as LimbType[]).map((k) => (
                      <option key={k} value={k}>
                        {LIMB_META[k].short} — {LIMB_META[k].label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="field-group">
                  <span className="field-label">Domyślny typ chwytu</span>
                  <select
                    className="select"
                    value={composerHoldType}
                    onChange={(e) => setComposerHoldType(e.target.value)}
                  >
                    {HOLD_TYPES.map((ht) => (
                      <option key={ht} value={ht}>
                        {ht}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {/* Placed steps list */}
              <div>
                <span className="field-label" style={{ display: 'block', marginBottom: 6 }}>
                  Chwyty na schemacie (kliknij skałę po lewej, aby dodać)
                </span>
                {draftSteps.length === 0 ? (
                  <div
                    style={{
                      padding: '0.75rem',
                      border: '1px dashed var(--border-strong)',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '0.84rem',
                      color: 'var(--ink-secondary)',
                    }}
                  >
                    Brak dodanych chwytów. Kliknij dowolne miejsce na schemacie ściany, aby ustawić ruch #1.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {draftSteps.map((step) => (
                      <div key={step.stepNumber} className="composer-step-editor">
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                          <span
                            className="step-badge"
                            style={{ backgroundColor: LIMB_META[step.limb].color }}
                          >
                            {step.stepNumber}
                          </span>
                          <select
                            className="select"
                            aria-label={`Kończyna ruchu ${step.stepNumber}`}
                            style={{ maxWidth: 135 }}
                            value={step.limb}
                            onChange={(e) =>
                              handleUpdateDraftStep(step.stepNumber, {
                                limb: e.target.value as LimbType,
                              })
                            }
                          >
                            {(Object.keys(LIMB_META) as LimbType[]).map((k) => (
                              <option key={k} value={k}>
                                {LIMB_META[k].label}
                              </option>
                            ))}
                          </select>
                          <select
                            className="select"
                            aria-label={`Typ chwytu ruchu ${step.stepNumber}`}
                            style={{ maxWidth: 125 }}
                            value={step.holdType}
                            onChange={(e) =>
                              handleUpdateDraftStep(step.stepNumber, {
                                holdType: e.target.value,
                              })
                            }
                          >
                            {HOLD_TYPES.map((ht) => (
                              <option key={ht} value={ht}>
                                {ht}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            className="btn btn-danger-ghost"
                            style={{ marginLeft: 'auto' }}
                            onClick={() => handleRemoveDraftStep(step.stepNumber)}
                            aria-label={`Usuń ruch ${step.stepNumber}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                        <input
                          className="input"
                          placeholder={`Opis ruchu #${step.stepNumber} (np. przyciągnij biodro i sięgnij w górę)`}
                          value={step.description}
                          onFocus={() => setActiveStepNumber(step.stepNumber)}
                          onChange={(e) =>
                            handleUpdateDraftStep(step.stepNumber, { description: e.target.value })
                          }
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Climber-body / movement tags */}
              <div>
                <span className="field-label" style={{ display: 'block', marginBottom: 6 }}>
                  Tagi stylu i parametrów
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '0.45rem' }}>
                  {SUGGESTED_TAGS.map((tag) => {
                    const active = draftTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        className="tag-chip"
                        style={
                          active
                            ? {
                                backgroundColor: 'var(--ink-primary)',
                                color: '#fffdf9',
                                border: 'none',
                              }
                            : { border: '1px solid var(--border-rule)' }
                        }
                        onClick={() => handleToggleTag(tag)}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <input
                    className="input"
                    placeholder="Własny tag (np. kneebar)"
                    value={customTag}
                    onChange={(e) => setCustomTag(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddCustomTag();
                      }
                    }}
                  />
                  <button type="button" className="btn btn-secondary btn-sm" onClick={handleAddCustomTag}>
                    Dodaj tag
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                <button type="button" className="btn btn-secondary" onClick={handleToggleComposer}>
                  Anuluj
                </button>
                <button type="submit" className="btn btn-primary" disabled={submittingBeta}>
                  {submittingBeta ? 'Publikowanie...' : 'Opublikuj betę'}
                </button>
              </div>
            </form>
          )}

          <div className="section-bar">
            <h2 className="section-heading">Bety społeczności ({betas.length})</h2>
            <span style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>
              Posortowane wg głosów
            </span>
          </div>

          {betas.length === 0 ? (
            <div className="empty-state">
              <p style={{ margin: '0 0 0.75rem' }}>
                Ta droga nie ma jeszcze zapisanej bety. Zaznacz chwyty na ścianie i pomóż innym wspinaczom.
              </p>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => setComposerOpen(true)}>
                Dodaj pierwszą betę
              </button>
            </div>
          ) : (
            betas.map((beta) => {
              const isSelected = !composerOpen && selectedBeta?.id === beta.id;
              const commentsOpen = openCommentsBetaId === beta.id;
              const comments = commentsMap[beta.id] ?? [];
              return (
                <article
                  key={beta.id}
                  className={`beta-card ${isSelected ? 'selected' : ''}`}
                  data-testid={`beta-card-${beta.id}`}
                >
                  <div className="beta-card-head">
                    <div>
                      <button
                        type="button"
                        className="beta-title-btn"
                        onClick={() => handleSelectBeta(beta)}
                      >
                        {beta.title}
                      </button>
                      <div className="beta-author-meta">
                        <strong>{beta.userDisplayName}</strong>
                        <span className="mono-metric">
                          {beta.userHeightCm} cm · ape {formatApeIndex(beta.userApeIndexCm)}
                        </span>
                        <span>{formatPolishDate(beta.createdAt)}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      className={`vote-btn ${beta.userHasVoted ? 'voted' : ''}`}
                      onClick={() => void onToggleVote(beta.id)}
                      aria-pressed={beta.userHasVoted}
                      aria-label={`Zagłosuj na betę ${beta.title}`}
                      data-testid={`vote-btn-${beta.id}`}
                    >
                      <ThumbsUp size={13} />
                      <span>{beta.votesCount}</span>
                    </button>
                  </div>

                  {beta.summary && (
                    <p style={{ margin: '0.55rem 0 0', fontSize: '0.87rem', color: 'var(--ink-secondary)' }}>
                      {beta.summary}
                    </p>
                  )}

                  {beta.keyTags.length > 0 && (
                    <div className="beta-tags">
                      {beta.keyTags.map((tag) => (
                        <span key={tag} className="tag-chip">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginTop: '0.7rem',
                      gap: '0.5rem',
                    }}
                  >
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => handleSelectBeta(beta)}
                    >
                      {isSelected ? 'Wyświetlana na ścianie' : `Pokaż na ścianie (${beta.steps.length})`}
                    </button>

                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => void handleToggleComments(beta.id)}
                      data-testid={`comments-toggle-${beta.id}`}
                    >
                      <MessageSquare size={14} />
                      <span>Komentarze ({beta.commentsCount})</span>
                    </button>
                  </div>

                  {commentsOpen && (
                    <div className="comments-drawer" data-testid={`comments-drawer-${beta.id}`}>
                      {comments.length === 0 ? (
                        <p style={{ margin: '0 0 0.5rem', fontSize: '0.82rem', color: 'var(--ink-muted)' }}>
                          Brak komentarzy — napisz, czy ten patent zadziałał u Ciebie.
                        </p>
                      ) : (
                        comments.map((c) => (
                          <div key={c.id} className="comment-item">
                            <div className="comment-head">
                              <strong>{c.userDisplayName}</strong>
                              <span>{formatPolishDate(c.createdAt)}</span>
                            </div>
                            <div>{c.body}</div>
                          </div>
                        ))
                      )}

                      {commentError && <div className="error-inline">{commentError}</div>}

                      <form className="comment-form" onSubmit={(e) => void handleSubmitComment(e, beta.id)}>
                        <input
                          className="input"
                          placeholder="Dodaj komentarz lub dopytaj o ruch..."
                          aria-label="Treść komentarza"
                          value={commentDraft}
                          onChange={(e) => setCommentDraft(e.target.value)}
                        />
                        <button type="submit" className="btn btn-secondary btn-sm">
                          Wyślij
                        </button>
                      </form>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      </div>

      {ascentModalOpen && (
        <QuickAscentModal
          route={route}
          onClose={() => setAscentModalOpen(false)}
          onSubmit={onLogAscent}
        />
      )}
    </section>
  );
};
