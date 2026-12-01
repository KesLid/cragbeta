import { NextFunction, Request, Response, Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { BetaService } from '../services/beta.service';
import { createCommentSchema } from '../validation/schemas';

export function createBetasRouter(betaService: BetaService): Router {
  const router = Router();

  router.post(
    '/:betaId/vote',
    requireAuth,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const updatedBeta = await betaService.toggleVote(req.params.betaId, req.authUser!.userId);
        res.status(200).json(updatedBeta);
      } catch (error) {
        next(error);
      }
    }
  );

  router.get('/:betaId/comments', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const comments = await betaService.listComments(req.params.betaId);
      res.status(200).json(comments);
    } catch (error) {
      next(error);
    }
  });

  router.post(
    '/:betaId/comments',
    requireAuth,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const payload = createCommentSchema.parse(req.body);
        const created = await betaService.createComment(
          req.params.betaId,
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
