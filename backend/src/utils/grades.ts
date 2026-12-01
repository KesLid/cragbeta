export const KURTYKA_GRADES = [
  'III',
  'III+',
  'IV',
  'IV+',
  'V-',
  'V',
  'V+',
  'VI-',
  'VI',
  'VI+',
  'VI.1',
  'VI.1+',
  'VI.2',
  'VI.2+',
  'VI.3',
  'VI.3+',
  'VI.4',
  'VI.4+',
  'VI.5',
  'VI.5+',
  'VI.6',
  'VI.6+',
  'VI.7',
  'VI.8',
] as const;

const GRADE_RANK_MAP = new Map<string, number>(
  KURTYKA_GRADES.map((grade, index) => [grade.toUpperCase(), index])
);

export function getGradeRank(gradePl: string): number {
  const normalized = gradePl.trim().toUpperCase();
  const rank = GRADE_RANK_MAP.get(normalized);
  return rank !== undefined ? rank : -1;
}

export function compareGradesDesc(a: string, b: string): number {
  const rankDiff = getGradeRank(b) - getGradeRank(a);
  if (rankDiff !== 0) {
    return rankDiff;
  }
  return a.localeCompare(b, 'pl');
}
