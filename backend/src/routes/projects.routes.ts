import { NextFunction, Request, Response, Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { ProjectService } from '../services/project.service';
import {
  createProjectSchema,
  projectQuerySchema,
  updateProjectSchema,
} from '../validation/schemas';

export function createProjectsRouter(projectService: ProjectService): Router {
  const router = Router();

  router.get('/', async (req: Request, res: Response, next: NextFunction) => {
    try {
      const filters = projectQuerySchema.parse(req.query);
      const projects = await projectService.listProjects(filters);
      res.status(200).json(projects);
    } catch (error) {
      next(error);
    }
  });

  router.post('/', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const payload = createProjectSchema.parse(req.body);
      const created = await projectService.createProject(req.authUser!.userId, payload);
      res.status(201).json(created);
    } catch (error) {
      next(error);
    }
  });

  router.patch('/:id', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
    try {
      const payload = updateProjectSchema.parse(req.body);
      const updated = await projectService.updateProject(
        req.params.id,
        req.authUser!.userId,
        payload
      );
      res.status(200).json(updated);
    } catch (error) {
      next(error);
    }
  });

  router.delete('/:id', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
    try {
      await projectService.deleteProject(req.params.id, req.authUser!.userId);
      res.status(204).send();
    } catch (error) {
      next(error);
    }
  });

  return router;
}
