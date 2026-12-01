import crypto from 'crypto';
import { CragBetaRepository } from '../repositories/repository.interface';
import { Crag, Route, RouteFilters } from '../types';
import { HttpError } from '../utils/errors';
import { CreateRoutePayload } from '../validation/schemas';

export class RouteService {
  constructor(private readonly repo: CragBetaRepository) {}

  async listCrags(): Promise<Crag[]> {
    return this.repo.listCrags();
  }

  async listRoutes(filters?: RouteFilters): Promise<Route[]> {
    return this.repo.listRoutes(filters);
  }

  async getRouteById(routeId: string): Promise<Route> {
    const route = await this.repo.findRouteById(routeId);
    if (!route) {
      throw new HttpError(404, 'Nie znaleziono wskazanej drogi.');
    }
    return route;
  }

  async createRoute(userId: string, payload: CreateRoutePayload): Promise<Route> {
    const crag = await this.repo.findCragById(payload.cragId);
    if (!crag) {
      throw new HttpError(404, 'Nie znaleziono wybranego rejonu wspinaczkowego.');
    }

    return this.repo.createRoute({
      id: `route-${crypto.randomUUID()}`,
      cragId: payload.cragId,
      name: payload.name,
      gradePl: payload.gradePl,
      gradeFr: payload.gradeFr,
      style: payload.style,
      lengthMeters: payload.lengthMeters,
      boltsCount: payload.boltsCount,
      rockType: payload.rockType,
      description: payload.description,
      wallPreset: payload.wallPreset,
      createdBy: userId,
    });
  }
}
