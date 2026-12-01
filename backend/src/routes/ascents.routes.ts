import { NextFunction, Request, Response, Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { AscentService } from '../services/ascent.service';
import { ascentQuerySchema, createAscentSchema } from '../validation/schemas';

export function createAscentsRouter(ascentService: AscentService): Router {
  const router = Router();

  router.get('/', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const filters = ascentQuerySchema.parse(req.query);
      const ascents = await ascentService.listAscents(filters);
      res.status(200).json(ascents);
    } catch (error) {
      next(error);
    }
  });

  router.post('/', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const payload = createAscentSchema.parse(req.body);
      const created = await ascentService.createAscent(req.authUser!.userId, payload);
      res.status(201).json(created);
    } catch (error) {
      next(error);
    }
  });

  router.delete('/:id', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
    try {
      await ascentService.deleteAscent(req.params.id, req.authUser!.userId);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  });

  return router;
}
