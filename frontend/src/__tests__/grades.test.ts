import { describe, expect, it } from 'vitest';
import {
  buildUserStats,
  compareGrades,
  formatApeIndex,
  getDefaultFrGrade,
  getGradeRank,
  isGradeInRange,
} from '../utils/grades';
import type { Ascent, Route } from '../types';

describe('grades utilities & pyramid analytics', () => {
  it('ranks and sorts Kurtyka grades accurately', () => {
    expect(getGradeRank('VI.1')).toBeLessThan(getGradeRank('VI.1+'));
    expect(getGradeRank('VI.3+')).toBeLessThan(getGradeRank('VI.4'));
    expect(getGradeRank('VI.5')).toBeGreaterThan(getGradeRank('VI.2+'));

    const unsorted = ['VI.4', 'VI.1', 'VI.3+', 'VI.2', 'VI.5'];
    const sorted = [...unsorted].sort(compareGrades);
    expect(sorted).toEqual(['VI.1', 'VI.2', 'VI.3+', 'VI.4', 'VI.5']);
  });

  it('maps Polish grades to default French/Font equivalents and filters ranges', () => {
    expect(getDefaultFrGrade('VI.3')).toBe('6c+');
    expect(getDefaultFrGrade('VI.4+')).toBe('7b');
    expect(isGradeInRange('VI.3', 'VI.2', 'VI.4')).toBe(true);
    expect(isGradeInRange('VI.1', 'VI.2', 'VI.4')).toBe(false);
    expect(isGradeInRange('VI.5', 'VI.2', 'VI.4')).toBe(false);
    expect(formatApeIndex(4)).toBe('+4');
    expect(formatApeIndex(-2)).toBe('-2');
    expect(formatApeIndex(0)).toBe('0');
  });

  it('builds a descending grade pyramid, total meters, style breakdown, and hardest route', () => {
    const routes: Route[] = [
      {
        id: 'r1',
        cragId: 'c1',
        cragName: 'Podlesice',
        name: 'Linia A',
        gradePl: 'VI.2',
        gradeFr: '6b+',
        style: 'sport',
        lengthMeters: 18,
        boltsCount: 7,
        rockType: 'Wapień',
        description: '',
        avgRating: 4.5,
        ascentsCount: 1,
        betaCount: 0,
        wallPreset: 'limestone_slab',
        createdBy: 'u1',
        createdAt: '2025-01-01T00:00:00Z',
      },
      {
        id: 'r2',
        cragId: 'c1',
        cragName: 'Podlesice',
        name: 'Linia B',
        gradePl: 'VI.4',
        gradeFr: '7a+',
        style: 'sport',
        lengthMeters: 22,
        boltsCount: 9,
        rockType: 'Wapień',
        description: '',
        avgRating: 5,
        ascentsCount: 2,
        betaCount: 1,
        wallPreset: 'limestone_overhang',
        createdBy: 'u1',
        createdAt: '2025-01-02T00:00:00Z',
      },
    ];

    const ascents: Ascent[] = [
      {
        id: 'a1',
        routeId: 'r1',
        routeName: 'Linia A',
        routeGradePl: 'VI.2',
        cragName: 'Podlesice',
        userId: 'u1',
        userDisplayName: 'Kasia',
        style: 'OS',
        attempts: 1,
        climbedAt: '2025-05-01',
        perceivedGrade: 'VI.2',
        rating: 4,
        notes: '',
        createdAt: '2025-05-01T10:00:00Z',
      },
      {
        id: 'a2',
        routeId: 'r2',
        routeName: 'Linia B',
        routeGradePl: 'VI.4',
        cragName: 'Podlesice',
        userId: 'u1',
        userDisplayName: 'Kasia',
        style: 'TR',
        attempts: 2,
        climbedAt: '2025-05-02',
        perceivedGrade: 'VI.4',
        rating: 5,
        notes: '',
        createdAt: '2025-05-02T10:00:00Z',
      },
      {
        id: 'a3',
        routeId: 'r2',
        routeName: 'Linia B',
        routeGradePl: 'VI.4',
        cragName: 'Podlesice',
        userId: 'u1',
        userDisplayName: 'Kasia',
        style: 'RP',
        attempts: 4,
        climbedAt: '2025-05-05',
        perceivedGrade: 'VI.4',
        rating: 5,
        notes: '',
        createdAt: '2025-05-05T10:00:00Z',
      },
    ];

    const stats = buildUserStats('u1', ascents, routes);
    expect(stats.totalAscents).toBe(3);
    expect(stats.totalMeters).toBe(18 + 22 + 22);
    expect(stats.styleBreakdown).toEqual({ OS: 1, Flash: 0, RP: 1, PP: 0, TR: 1 });
    // RP beats TR at the same VI.4 grade
    expect(stats.hardestRoute).toEqual({
      routeId: 'r2',
      routeName: 'Linia B',
      gradePl: 'VI.4',
      style: 'RP',
    });
    // Highest grade at top of pyramid
    expect(stats.pyramid.map((r) => [r.gradePl, r.count])).toEqual([
      ['VI.4', 2],
      ['VI.2', 1],
    ]);
  });
});
