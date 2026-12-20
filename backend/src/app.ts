import cors from 'cors';
import express, { Express, Request, Response } from 'express';
import helmet from 'helmet';
import { errorHandler } from './middleware/errorHandler';
import { CragBetaRepository } from './repositories/repository.interface';
import { createAscentsRouter } from './routes/ascents.routes';
import { createAuthRouter } from './routes/auth.routes';
import { createBetasRouter } from './routes/betas.routes';
import { createConditionsRouter } from './routes/conditions.routes';
import { createCragsRouter } from './routes/crags.routes';
import { createProjectsRouter } from './routes/projects.routes';
import { createRoutesRouter } from './routes/routes.routes';
import { createStatsRouter } from './routes/stats.routes';
import { createTripsRouter } from './routes/trips.routes';
import { AscentService } from './services/ascent.service';
import { AuthService } from './services/auth.service';
import { BetaService } from './services/beta.service';
import { ConditionService } from './services/condition.service';
import { ProjectService } from './services/project.service';
import { RouteService } from './services/route.service';
import { StatsService } from './services/stats.service';
import { TripService } from './services/trip.service';

export function createApp(repo: CragBetaRepository): Express {
  const app = express();

  const corsOrigin = process.env.CORS_ORIGIN?.trim() || 'http://127.0.0.1:5173';

  app.use(helmet());
  app.use(
    cors({
      origin: corsOrigin.split(',').map((origin) => origin.trim()),
      credentials: false,
    })
  );
  app.use(express.json({ limit: '1mb' }));

  const authService = new AuthService(repo);
  const routeService = new RouteService(repo);
  const ascentService = new AscentService(repo);
  const betaService = new BetaService(repo);
  const statsService = new StatsService(repo);
  const projectService = new ProjectService(repo);
  const conditionService = new ConditionService(repo);
  const tripService = new TripService(repo);

  app.get('/api/health', (_req: Request, res: Response) => {
    res.status(200).json({
      status: 'ok',
      service: 'cragbeta-api',
      storage: repo.storageKind,
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', createAuthRouter(authService));
  app.use('/api/crags', createCragsRouter(routeService, conditionService));
  app.use('/api/routes', createRoutesRouter(routeService, betaService));
  app.use('/api/ascents', createAscentsRouter(ascentService));
  app.use('/api/betas', createBetasRouter(betaService));
  app.use('/api/stats', createStatsRouter(statsService));
  app.use('/api/projects', createProjectsRouter(projectService));
  app.use('/api/conditions', createConditionsRouter(conditionService));
  app.use('/api/trips', createTripsRouter(tripService));

  app.use('/api', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'Nie znaleziono zasobu API.' });
  });

  app.use(errorHandler);

  return app;
}
