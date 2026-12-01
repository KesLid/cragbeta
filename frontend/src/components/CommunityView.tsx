import React, { useMemo, useState } from 'react';
import { CheckCircle2, Layers, RotateCcw, UserPlus } from 'lucide-react';
import type {
  Ascent,
  BetaGuide,
  RegisterUserInput,
  Route,
  User,
} from '../types';
import { formatApeIndex, formatPolishDate } from '../utils/grades';

interface CommunityViewProps {
  users: User[];
  currentUser: User;
  routes: Route[];
  ascents: Ascent[];
  betas: BetaGuide[];
  isDemoMode: boolean;
  onSwitchUser: (userId: string) => Promise<void>;
  onRegisterUser: (input: RegisterUserInput) => Promise<void>;
  onResetDemo: () => Promise<void>;
  onOpenRoute: (routeId: string) => void;
}

type FeedItem =
  | { kind: 'ascent'; id: string; createdAt: string; ascent: Ascent }
  | { kind: 'beta'; id: string; createdAt: string; beta: BetaGuide; routeName: string; routeGradePl: string; cragName: string };

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  return parts.length >= 2
    ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
    : name.slice(0, 2).toUpperCase();
}

export const CommunityView: React.FC<CommunityViewProps> = ({
  users,
  currentUser,
  routes,
  ascents,
  betas,
  isDemoMode,
  onSwitchUser,
  onRegisterUser,
  onResetDemo,
  onOpenRoute,
}) => {
  const [showRegister, setShowRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [homeCrag, setHomeCrag] = useState('Dolina Kobylańska');
  const [heightCm, setHeightCm] = useState(174);
  const [apeIndexCm, setApeIndexCm] = useState(2);
  const [bio, setBio] = useState('');
  const [error, setError] = useState<string | null>(null);

  const feed = useMemo<FeedItem[]>(() => {
    const routeById = new Map(routes.map((r) => [r.id, r]));
    const items: FeedItem[] = [
      ...ascents.map((ascent) => ({
        kind: 'ascent' as const,
        id: `a-${ascent.id}`,
        createdAt: ascent.createdAt,
        ascent,
      })),
      ...betas.map((beta) => {
        const route = routeById.get(beta.routeId);
        return {
          kind: 'beta' as const,
          id: `b-${beta.id}`,
          createdAt: beta.createdAt,
          beta,
          routeName: route?.name ?? 'Droga wspinaczkowa',
          routeGradePl: route?.gradePl ?? '',
          cragName: route?.cragName ?? '',
        };
      }),
    ];
    return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }, [ascents, betas, routes]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await onRegisterUser({
        username,
        displayName,
        homeCrag,
        heightCm,
        apeIndexCm,
        bio,
      });
      setUsername('');
      setDisplayName('');
      setBio('');
      setShowRegister(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nie udało się utworzyć profilu.');
    }
  };

  return (
    <section aria-label="Społeczność wspinaczkowa">
      <div className="editorial-strip" style={{ marginBottom: '1.25rem' }}>
        <div>
          <h1 className="editorial-title">Społeczność w skałach</h1>
          <p className="editorial-lead">
            Najnowsze przejścia i patenty dodane przez wspinaczy. W trybie Live Demo możesz
            przełączać się między profilami lub założyć własny profil z dopasowanym wzrostem i ape
            index.
          </p>
        </div>

        {isDemoMode && (
          <div className="editorial-aside">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => void onResetDemo()}
            >
              <RotateCcw size={14} />
              <span>Przywróć dane startowe demo</span>
            </button>
          </div>
        )}
      </div>

      <div className="community-grid">
        {/* Chronological Community Feed */}
        <div>
          <div className="section-bar" style={{ marginBottom: '0.75rem' }}>
            <h2 className="section-heading">Aktywność w rejonach ({feed.length})</h2>
          </div>

          <div className="feed-list">
            {feed.map((item) =>
              item.kind === 'ascent' ? (
                <article key={item.id} className="feed-item">
                  <div className="feed-item-head">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                      <CheckCircle2 size={16} color="#2F5D50" />
                      <strong>{item.ascent.userDisplayName}</strong>
                      <span style={{ color: 'var(--ink-secondary)' }}>przeszła/przeszedł</span>
                      <button
                        type="button"
                        className="beta-title-btn"
                        onClick={() => onOpenRoute(item.ascent.routeId)}
                      >
                        {item.ascent.routeName}
                      </button>
                    </div>
                    <span className="mono-metric" style={{ color: 'var(--ink-muted)' }}>
                      {formatPolishDate(item.ascent.climbedAt)}
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    <span className="tag-chip">{item.ascent.cragName}</span>
                    <span className="mono-metric">
                      <strong>{item.ascent.routeGradePl}</strong>
                    </span>
                    <span className={`ascent-style-badge style-${item.ascent.style}`}>
                      {item.ascent.style}
                    </span>
                    <span className="mono-metric" style={{ color: 'var(--ink-secondary)' }}>
                      {item.ascent.rating}/5
                    </span>
                  </div>

                  {item.ascent.notes && (
                    <p style={{ margin: '0.2rem 0 0', fontSize: '0.87rem', color: 'var(--ink-secondary)' }}>
                      {item.ascent.notes}
                    </p>
                  )}
                </article>
              ) : (
                <article key={item.id} className="feed-item">
                  <div className="feed-item-head">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                      <Layers size={16} color="#C85A32" />
                      <strong>{item.beta.userDisplayName}</strong>
                      <span style={{ color: 'var(--ink-secondary)' }}>udostępnił(a) betę do</span>
                      <button
                        type="button"
                        className="beta-title-btn"
                        onClick={() => onOpenRoute(item.beta.routeId)}
                      >
                        {item.routeName}
                      </button>
                    </div>
                    <span className="mono-metric" style={{ color: 'var(--ink-muted)' }}>
                      {formatPolishDate(item.beta.createdAt)}
                    </span>
                  </div>

                  <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{item.beta.title}</div>

                  <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    {item.cragName && <span className="tag-chip">{item.cragName}</span>}
                    {item.routeGradePl && <span className="mono-metric">{item.routeGradePl}</span>}
                    <span className="mono-metric" style={{ color: 'var(--ink-secondary)' }}>
                      {item.beta.userHeightCm} cm · ape {formatApeIndex(item.beta.userApeIndexCm)}
                    </span>
                    <span className="mono-metric" style={{ color: 'var(--accent-terracotta)' }}>
                      {item.beta.steps.length} ruchów · {item.beta.votesCount} głosów
                    </span>
                  </div>
                </article>
              ),
            )}
          </div>
        </div>

        {/* Climbers & Profile Switcher */}
        <aside className="sheet-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div className="section-bar">
            <h2 className="section-heading">Wspinacze ({users.length})</h2>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setShowRegister((prev) => !prev)}
            >
              <UserPlus size={14} />
              <span>{showRegister ? 'Ukryj' : 'Nowy profil'}</span>
            </button>
          </div>

          {showRegister && (
            <form className="composer-card form-stack" onSubmit={handleRegister}>
              <strong style={{ fontSize: '0.9rem' }}>Utwórz lokalny profil wspinacza</strong>
              {error && <div className="error-inline">{error}</div>}

              <label className="field-group">
                <span className="field-label">Imię i nazwisko / ksywka</span>
                <input
                  className="input"
                  placeholder="Np. Ola Górska"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  required
                />
              </label>

              <label className="field-group">
                <span className="field-label">Nazwa użytkownika</span>
                <input
                  className="input"
                  placeholder="Np. ola_skaly"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </label>

              <label className="field-group">
                <span className="field-label">Domowy rejon</span>
                <input
                  className="input"
                  value={homeCrag}
                  onChange={(e) => setHomeCrag(e.target.value)}
                />
              </label>

              <div className="form-grid-2">
                <label className="field-group">
                  <span className="field-label">Wzrost (cm)</span>
                  <input
                    className="input"
                    type="number"
                    min={130}
                    max={220}
                    value={heightCm}
                    onChange={(e) => setHeightCm(Number(e.target.value))}
                  />
                </label>

                <label className="field-group">
                  <span className="field-label">Ape index (cm)</span>
                  <input
                    className="input"
                    type="number"
                    min={-15}
                    max={20}
                    value={apeIndexCm}
                    onChange={(e) => setApeIndexCm(Number(e.target.value))}
                  />
                </label>
              </div>

              <label className="field-group">
                <span className="field-label">Krótkie bio</span>
                <input
                  className="input"
                  placeholder="Ulubiony styl, cele na sezon..."
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                />
              </label>

              <button type="submit" className="btn btn-pine btn-sm">
                Zapisz i przełącz profil
              </button>
            </form>
          )}

          {users.map((user) => {
            const isActive = user.id === currentUser.id;
            return (
              <div key={user.id} className={`climber-card ${isActive ? 'active' : ''}`}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  <span
                    className="avatar-circle lg"
                    style={{ backgroundColor: user.avatarColor }}
                  >
                    {getInitials(user.displayName)}
                  </span>
                  <div style={{ flex: 1 }}>
                    <strong style={{ display: 'block', fontSize: '0.94rem' }}>
                      {user.displayName}
                    </strong>
                    <span className="mono-metric" style={{ color: 'var(--ink-secondary)' }}>
                      @{user.username} · {user.heightCm} cm · ape {formatApeIndex(user.apeIndexCm)}
                    </span>
                  </div>
                </div>
                <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
                  {user.bio}
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>
                    Rejon: {user.homeCrag}
                  </span>
                  {isActive ? (
                    <span className="tag-chip style-sport">Aktywny profil</span>
                  ) : (
                    isDemoMode && (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => void onSwitchUser(user.id)}
                      >
                        Przełącz
                      </button>
                    )
                  )}
                </div>
              </div>
            );
          })}
        </aside>
      </div>
    </section>
  );
};
