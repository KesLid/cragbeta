import { CragBetaRepository } from '../repositories/repository.interface';
import {
  AscentStyle,
  GradePyramidRow,
  HardestRouteSummary,
  UserStats,
} from '../types';
import { HttpError } from '../utils/errors';
import { compareGradesDesc, getGradeRank } from '../utils/grades';

const STYLE_PRIORITY: Record<AscentStyle, number> = {
  OS: 5,
  Flash: 4,
  RP: 3,
  PP: 2,
  TR: 1,
};

export class StatsService {
  constructor(private readonly repo: CragBetaRepository) {}

  async getUserStats(userId: string): Promise<UserStats> {
    const user = await this.repo.findUserById(userId);
    if (!user) {
      throw new HttpError(404, 'Nie znaleziono użytkownika.');
    }

    const [ascents, routes] = await Promise.all([
      this.repo.listAscents({ userId }),
      this.repo.listRoutes(),
    ]);

    const routeLengthById = new Map<string, number>();
    for (const route of routes) {
      routeLengthById.set(route.id, route.lengthMeters);
    }

    const styleBreakdown: Record<AscentStyle, number> = {
      OS: 0,
      Flash: 0,
      RP: 0,
      PP: 0,
      TR: 0,
    };

    const uniqueRouteIds = new Set<string>();
    const pyramidMap = new Map<string, GradePyramidRow>();

    let totalMeters = 0;
    let hardestRoute: HardestRouteSummary | null = null;
    let hardestRank = -Infinity;
    let hardestStyleScore = -Infinity;

    for (const ascent of ascents) {
      styleBreakdown[ascent.style] += 1;
      uniqueRouteIds.add(ascent.routeId);
      totalMeters += routeLengthById.get(ascent.routeId) ?? 0;

      const gradePl = ascent.routeGradePl;
      const rank = getGradeRank(gradePl);
      const styleScore = STYLE_PRIORITY[ascent.style];

      if (
        rank > hardestRank ||
        (rank === hardestRank && styleScore > hardestStyleScore) ||
        (rank === hardestRank &&
          styleScore === hardestStyleScore &&
          hardestRoute !== null &&
          ascent.climbedAt > hardestRoute.climbedAt)
      ) {
        hardestRank = rank;
        hardestStyleScore = styleScore;
        hardestRoute = {
          routeId: ascent.routeId,
          routeName: ascent.routeName,
          gradePl,
          cragName: ascent.cragName,
          style: ascent.style,
          climbedAt: ascent.climbedAt,
        };
      }

      const existingRow = pyramidMap.get(gradePl);
      if (existingRow) {
        existingRow.count += 1;
        existingRow.styles[ascent.style] = (existingRow.styles[ascent.style] ?? 0) + 1;
      } else {
        pyramidMap.set(gradePl, {
          gradePl,
          rank,
          count: 1,
          styles: { [ascent.style]: 1 },
        });
      }
    }

    const pyramid = Array.from(pyramidMap.values()).sort((a, b) =>
      compareGradesDesc(a.gradePl, b.gradePl)
    );

    return {
      userId,
      totalAscents: ascents.length,
      totalMeters,
      uniqueRoutes: uniqueRouteIds.size,
      hardestRoute,
      styleBreakdown,
      pyramid,
    };
  }
}
