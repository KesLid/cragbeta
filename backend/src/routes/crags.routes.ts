import { NextFunction, Request, Response, Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { ConditionService } from '../services/condition.service';
import { RouteService } from '../services/route.service';
import { createConditionSchema } from '../validation/schemas';

export function createCragsRouter(
  routeService: RouteService,
  conditionService: ConditionService
): Router {
  const router = Router();

  router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const crags = await routeService.listCrags();
      res.status(200).json(crags);
    } catch (error) {
      next(error);
    }
  });

  router.get('/:cragId/conditions', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const conditions = await conditionService.listConditionsForCrag(req.params.cragId);
      res.status(200).json(conditions);
    } catch (error) {
      next(error);
    }
  });

  router.post(
    '/:cragId/conditions',
    requireAuth,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const payload = createConditionSchema.parse(req.body);
        const created = await conditionService.createCondition(
          req.params.cragId,
          req.authUser!.userId,
          payload
        );
        res.status(201).json(created);
      } catch (error) {
        next(error);
      }
    }
  );

  return router;
}
