import type {
  Ascent,
  AscentStyle,
  CrowdLevel,
  FrictionLevel,
  GradePyramidRow,
  ProjectPriority,
  ProjectStatus,
  RockStatus,
  Route,
  TripStatus,
  TripStyle,
  UserStats,
} from '../types';

export interface GradeDefinition {
  pl: string;
  fr: string;
  rank: number;
}

/**
 * Kurtyka (Polish) <-> French/Font grade scale ordered from easiest to hardest.
 */
export const KURTYKA_GRADES: GradeDefinition[] = [
  { pl: 'V', fr: '5a', rank: 10 },
  { pl: 'V+', fr: '5b', rank: 15 },
  { pl: 'VI', fr: '5c', rank: 20 },
  { pl: 'VI+', fr: '6a', rank: 25 },
  { pl: 'VI.1', fr: '6a+', rank: 30 },
  { pl: 'VI.1+', fr: '6b', rank: 35 },
  { pl: 'VI.2', fr: '6b+', rank: 40 },
  { pl: 'VI.2+', fr: '6c', rank: 45 },
  { pl: 'VI.3', fr: '6c+', rank: 50 },
  { pl: 'VI.3+', fr: '7a', rank: 55 },
  { pl: 'VI.4', fr: '7a+', rank: 60 },
  { pl: 'VI.4+', fr: '7b', rank: 65 },
  { pl: 'VI.5', fr: '7b+', rank: 70 },
  { pl: 'VI.5+', fr: '7c', rank: 75 },
  { pl: 'VI.6', fr: '8a', rank: 80 },
];

const GRADE_RANK_MAP = new Map<string, number>(
  KURTYKA_GRADES.map((g) => [g.pl.toUpperCase(), g.rank]),
);

const GRADE_FR_MAP = new Map<string, string>(
  KURTYKA_GRADES.map((g) => [g.pl.toUpperCase(), g.fr]),
);

export function getGradeRank(gradePl: string): number {
  const normalized = gradePl.trim().toUpperCase();
  const exact = GRADE_RANK_MAP.get(normalized);
  if (exact !== undefined) {
    return exact;
  }
  // Fallback heuristic for variations like "VI.4/4+"
  const baseMatch = normalized.match(/^VI\.(\d)(\+)?/);
  if (baseMatch) {
    const level = Number(baseMatch[1]);
    const hasPlus = Boolean(baseMatch[2]);
    return 20 + level * 10 + (hasPlus ? 5 : 0);
  }
  return 0;
}

export function getDefaultFrGrade(gradePl: string): string {
  return GRADE_FR_MAP.get(gradePl.trim().toUpperCase()) ?? '6b';
}

export function compareGrades(a: string, b: string): number {
  return getGradeRank(a) - getGradeRank(b);
}

export function isGradeInRange(
  gradePl: string,
  minGrade?: string,
  maxGrade?: string,
): boolean {
  const rank = getGradeRank(gradePl);
  if (minGrade && minGrade !== 'all' && rank < getGradeRank(minGrade)) {
    return false;
  }
  if (maxGrade && maxGrade !== 'all' && rank > getGradeRank(maxGrade)) {
    return false;
  }
  return true;
}

export const ASCENT_STYLE_LABELS: Record<AscentStyle, { short: string; full: string; desc: string }> = {
  OS: { short: 'OS', full: 'On-Sight', desc: 'Od strzału, bez wcześniejszej znajomości drogi' },
  Flash: { short: 'Flash', full: 'Flash', desc: 'W pierwszej próbie z wcześniejszą betą' },
  RP: { short: 'RP', full: 'Redpoint', desc: 'Czysto od dołu po wcześniejszych próbach' },
  PP: { short: 'PP', full: 'Pinkpoint', desc: 'Od dołu z wiszącymi ekspresami' },
  TR: { short: 'TR', full: 'Top-Rope', desc: 'Na wędkę' },
};

export const ROUTE_STYLE_LABELS = {
  sport: 'Sportowa',
  boulder: 'Boulder',
  trad: 'Trad',
} as const;

export const LIMB_META = {
  LH: { label: 'Lewa ręka', short: 'LH', color: '#C85A32' },
  RH: { label: 'Prawa ręka', short: 'RH', color: '#2B5B84' },
  LF: { label: 'Lewa noga', short: 'LF', color: '#2F5D50' },
  RF: { label: 'Prawa noga', short: 'RF', color: '#8B5E34' },
  BODY: { label: 'Pozycja ciała', short: 'CIAŁO', color: '#6B4E71' },
} as const;

export const HOLD_TYPES = [
  'krawądka',
  'oblak',
  'dziurka',
  'klamka',
  'ścisk',
  'stopień',
  'odciąg',
  'rysa',
] as const;

export const PROJECT_STATUS_META: Record<
  ProjectStatus,
  { label: string; tone: 'planned' | 'working' | 'close' | 'sent' }
> = {
  planned: { label: 'Do spróbowania', tone: 'planned' },
  working: { label: 'W trakcie', tone: 'working' },
  close: { label: 'Blisko', tone: 'close' },
  sent: { label: 'Zrobione', tone: 'sent' },
};

export const PROJECT_PRIORITY_META: Record<ProjectPriority, { label: string }> = {
  1: { label: 'Wysoki' },
  2: { label: 'Średni' },
  3: { label: 'Niski' },
};

export const ROCK_STATUS_META: Record<
  RockStatus,
  { label: string; tone: 'dry' | 'damp' | 'wet' | 'icy' }
> = {
  dry: { label: 'Sucho', tone: 'dry' },
  damp: { label: 'Wilgotno', tone: 'damp' },
  wet: { label: 'Mokro', tone: 'wet' },
  icy: { label: 'Oblodzone', tone: 'icy' },
};

export const FRICTION_META: Record<FrictionLevel, { label: string }> = {
  great: { label: 'Świetne' },
  good: { label: 'Dobre' },
  poor: { label: 'Słabe' },
};

export const CROWD_META: Record<CrowdLevel, { label: string }> = {
  quiet: { label: 'Pusto' },
  moderate: { label: 'Umiarkowanie' },
  busy: { label: 'Tłoczno' },
};

export const TRIP_STYLE_META: Record<TripStyle, { label: string }> = {
  sport: { label: 'Sport' },
  boulder: { label: 'Boulder' },
  trad: { label: 'Trad' },
  mixed: { label: 'Mix' },
};

export const TRIP_STATUS_META: Record<
  TripStatus,
  { label: string; tone: 'open' | 'full' | 'completed' | 'cancelled' }
> = {
  open: { label: 'Otwarty', tone: 'open' },
  full: { label: 'Komplet', tone: 'full' },
  completed: { label: 'Zakończony', tone: 'completed' },
  cancelled: { label: 'Odwołany', tone: 'cancelled' },
};

export function buildUserStats(
  userId: string,
  ascents: Ascent[],
  routes: Route[],
): UserStats {
  const userAscents = ascents.filter((a) => a.userId === userId);
  const routeMap = new Map(routes.map((r) => [r.id, r]));

  const styleBreakdown: Record<AscentStyle, number> = {
    OS: 0,
    Flash: 0,
    RP: 0,
    PP: 0,
    TR: 0,
  };

  let totalMeters = 0;
  let hardest: UserStats['hardestRoute'] = null;
  let hardestRank = -1;

  const pyramidMap = new Map<string, GradePyramidRow>();

  for (const ascent of userAscents) {
    styleBreakdown[ascent.style] = (styleBreakdown[ascent.style] ?? 0) + 1;
    const route = routeMap.get(ascent.routeId);
    totalMeters += route?.lengthMeters ?? 0;

    const grade = ascent.routeGradePl;
    const rank = getGradeRank(grade);
    const existing = pyramidMap.get(grade);
    if (existing) {
      existing.count += 1;
      existing.styles[ascent.style] = (existing.styles[ascent.style] ?? 0) + 1;
    } else {
      pyramidMap.set(grade, {
        gradePl: grade,
        rank,
        count: 1,
        styles: { [ascent.style]: 1 },
      });
    }

    // Hardest clean lead/boulder send prioritized over TR if equal grade
    const styleBonus = ascent.style === 'TR' ? 0 : 0.5;
    if (rank + styleBonus > hardestRank) {
      hardestRank = rank + styleBonus;
      hardest = {
        routeId: ascent.routeId,
        routeName: ascent.routeName,
        gradePl: ascent.routeGradePl,
        style: ascent.style,
      };
    }
  }

  // Sort pyramid highest grade at top (true climbing grade pyramid)
  const pyramid = Array.from(pyramidMap.values()).sort((a, b) => b.rank - a.rank);

  return {
    userId,
    totalAscents: userAscents.length,
    totalMeters,
    hardestRoute: hardest,
    styleBreakdown,
    pyramid,
  };
}

export function formatApeIndex(apeIndexCm: number): string {
  if (apeIndexCm > 0) return `+${apeIndexCm}`;
  return `${apeIndexCm}`;
}

export function formatPolishDate(isoDate: string): string {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat('pl-PL', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}
