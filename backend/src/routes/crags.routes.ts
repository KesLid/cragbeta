import { NextFunction, Request, Response, Router } from 'express';
import { RouteService } from '../services/route.service';

export function createCragsRouter(routeService: RouteService): Router {
  const router = Router();

  router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const crags = await routeService.listCrags();
      res.status(200).json(crags);
    } catch (error) {
      next(error);
    }
  });

  return router;
}
