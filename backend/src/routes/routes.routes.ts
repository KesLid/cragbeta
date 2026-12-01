import { NextFunction, Request, Response, Router } from 'express';
import { optionalAuth, requireAuth } from '../middleware/auth';
import { BetaService } from '../services/beta.service';
import { RouteService } from '../services/route.service';
import { createBetaSchema, createRouteSchema, routeQuerySchema } from '../validation/schemas';

export function createRoutesRouter(
  routeService: RouteService,
  betaService: BetaService
): Router {
  const router = Router();

  router.get('/', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const filters = routeQuerySchema.parse(req.query);
      const routes = await routeService.listRoutes(filters);
      res.status(200).json(routes);
    } catch (error) {
      next(error);
    }
  });

  router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const route = await routeService.getRouteById(req.params.id);
      res.status(200).json(route);
    } catch (error) {
      next(error);
    }
  });

  router.post('/', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const payload = createRouteSchema.parse(req.body);
      const created = await routeService.createRoute(req.authUser!.userId, payload);
      res.status(201).json(created);
    } catch (error) {
      next(error);
    }
  });

  router.get('/:id/betas', optionalAuth, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const betas = await betaService.listBetasForRoute(req.params.id, req.authUser?.userId);
      res.status(200).json(betas);
    } catch (error) {
      next(error);
    }
  });

  router.post('/:id/betas', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const payload = createBetaSchema.parse(req.body);
      const created = await betaService.createBeta(req.params.id, req.authUser!.userId, payload);
      res.status(201).json(created);
    } catch (error) {
      next(error);
    }
  });

  return router;
}
