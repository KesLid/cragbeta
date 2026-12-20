import React from 'react';
import { ArrowLeftRight, BookOpen, Calendar, CloudSun, Compass, Target, Users } from 'lucide-react';
import type { AppView, User } from '../types';

interface HeaderProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  onOpenGradeConverter?: () => void;
  currentUser: User | null;
  isDemoMode: boolean;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export const Header: React.FC<HeaderProps> = ({
  activeView,
  onNavigate,
  onOpenGradeConverter,
  currentUser,
  isDemoMode,
}) => {
  return (
    <header className="topo-header">
      {/* Subtle topographic elevation contour SVG backdrop */}
      <svg
        className="topo-header-bg"
        viewBox="0 0 1200 120"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M-20 92 C 140 50, 260 115, 420 68 C 580 22, 740 98, 920 56 C 1050 26, 1140 60, 1220 42"
          fill="none"
          stroke="#C8BFA9"
          strokeWidth="1.2"
        />
        <path
          d="M-20 72 C 160 28, 290 96, 450 48 C 610 4, 770 82, 950 38 C 1070 10, 1150 44, 1220 26"
          fill="none"
          stroke="#D8D1C3"
          strokeWidth="1"
        />
        <path
          d="M-20 108 C 120 78, 250 126, 405 88 C 570 48, 720 114, 900 76 C 1040 48, 1130 82, 1220 64"
          fill="none"
          stroke="#D8D1C3"
          strokeWidth="0.9"
        />
      </svg>

      <div className="topo-header-inner">
        <button
          type="button"
          className="brand-btn"
          onClick={() => onNavigate('explore')}
        >
          <span className="brand-mark" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M3 19L10 6L14.5 13.5L17.5 9L21 19H3Z" fill="#F6F3EC" />
              <circle cx="10" cy="6" r="2.2" fill="#C85A32" />
            </svg>
          </span>
          <span>
            <span className="brand-name">CragBeta</span>
            <span className="brand-sub">Przewodnik · Beta · Dziennik</span>
          </span>
        </button>

        <nav className="main-nav" aria-label="Nawigacja główna">
          <button
            type="button"
            className={`nav-tab ${activeView === 'explore' || activeView === 'route' ? 'active' : ''}`}
            onClick={() => onNavigate('explore')}
          >
            <Compass size={16} />
            <span>Odkrywaj</span>
          </button>
          <button
            type="button"
            className={`nav-tab ${activeView === 'projects' ? 'active' : ''}`}
            onClick={() => onNavigate('projects')}
          >
            <Target size={16} />
            <span>Moje projekty</span>
          </button>
          <button
            type="button"
            className={`nav-tab ${activeView === 'conditions' ? 'active' : ''}`}
            onClick={() => onNavigate('conditions')}
          >
            <CloudSun size={16} />
            <span>Rejony i warunki</span>
          </button>
          <button
            type="button"
            className={`nav-tab ${activeView === 'trips' ? 'active' : ''}`}
            onClick={() => onNavigate('trips')}
          >
            <Calendar size={16} />
            <span>Wypady</span>
          </button>
          <button
            type="button"
            className={`nav-tab ${activeView === 'logbook' ? 'active' : ''}`}
            onClick={() => onNavigate('logbook')}
          >
            <BookOpen size={16} />
            <span>Dziennik przejść</span>
          </button>
          <button
            type="button"
            className={`nav-tab ${activeView === 'community' ? 'active' : ''}`}
            onClick={() => onNavigate('community')}
          >
            <Users size={16} />
            <span>Społeczność</span>
          </button>
        </nav>

        <div className="header-actions">
          {onOpenGradeConverter && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onOpenGradeConverter}
              title="Otwórz konwerter skal wspinaczkowych"
              data-testid="open-grade-converter-btn"
            >
              <ArrowLeftRight size={14} />
              <span>Skale</span>
            </button>
          )}

          <span
            className={`mode-pill ${isDemoMode ? 'demo' : 'api'}`}
            data-testid="connection-mode-pill"
          >
            <span className="mode-dot" aria-hidden="true" />
            {isDemoMode ? 'Tryb Live Demo · dane lokalne' : 'Połączono z PostgreSQL API'}
          </span>

          {currentUser && (
            <button
              type="button"
              className="profile-pill"
              onClick={() => onNavigate('community')}
              title="Zmień profil wspinacza lub dodaj nowy"
            >
              <span
                className="avatar-circle"
                style={{ backgroundColor: currentUser.avatarColor }}
              >
                {getInitials(currentUser.displayName)}
              </span>
              <span>{currentUser.displayName}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
