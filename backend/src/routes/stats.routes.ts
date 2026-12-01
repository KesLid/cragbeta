import { NextFunction, Request, Response, Router } from 'express';
import { StatsService } from '../services/stats.service';

export function createStatsRouter(statsService: StatsService): Router {
  const router = Router();

  router.get('/user/:userId', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const stats = await statsService.getUserStats(req.params.userId);
      res.status(200).json(stats);
    } catch (error) {
      next(error);
    }
  });

  return router;
}
