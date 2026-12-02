import { NextFunction, Request, Response, Router } from 'express';
import { ConditionService } from '../services/condition.service';
import { conditionQuerySchema } from '../validation/schemas';

export function createConditionsRouter(conditionService: ConditionService): Router {
  const router = Router();

  router.get('/', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const filters = conditionQuerySchema.parse(req.query);
      const conditions = await conditionService.listConditions(filters);
      res.status(200).json(conditions);
    } catch (error) {
      next(error);
    }
  });

  return router;
}
