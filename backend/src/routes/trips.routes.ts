import { NextFunction, Request, Response, Router } from 'express';
import { optionalAuth, requireAuth } from '../middleware/auth';
import { TripService } from '../services/trip.service';
import { createTripSchema, joinTripSchema, tripQuerySchema } from '../validation/schemas';

export function createTripsRouter(tripService: TripService): Router {
  const router = Router();

  router.get('/', optionalAuth, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const filters = tripQuerySchema.parse(req.query);
      const trips = await tripService.listTrips(filters, req.authUser?.userId);
      res.status(200).json(trips);
    } catch (error) {
      next(error);
    }
  });

  router.post('/', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const payload = createTripSchema.parse(req.body);
      const created = await tripService.createTrip(req.authUser!.userId, payload);
      res.status(201).json(created);
    } catch (error) {
      next(error);
    }
  });

  router.post('/:id/join', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const payload = joinTripSchema.parse(req.body ?? {});
      const updated = await tripService.joinTrip(req.params.id, req.authUser!.userId, payload);
      res.status(200).json(updated);
    } catch (error) {
      next(error);
    }
  });

  router.post('/:id/leave', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const updated = await tripService.leaveTrip(req.params.id, req.authUser!.userId);
      res.status(200).json(updated);
    } catch (error) {
      next(error);
    }
  });

  router.delete('/:id', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
    try {
      await tripService.deleteTrip(req.params.id, req.authUser!.userId);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  });

  return router;
}
