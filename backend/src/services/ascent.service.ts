import crypto from 'crypto';
import { CragBetaRepository } from '../repositories/repository.interface';
import { Ascent, AscentFilters } from '../types';
import { HttpError } from '../utils/errors';
import { CreateAscentPayload } from '../validation/schemas';

export class AscentService {
  constructor(private readonly repo: CragBetaRepository) {}

  async listAscents(filters?: AscentFilters): Promise<Ascent[]> {
    return this.repo.listAscents(filters);
  }

  async createAscent(userId: string, payload: CreateAscentPayload): Promise<Ascent> {
    const route = await this.repo.findRouteById(payload.routeId);
    if (!route) {
      throw new HttpError(404, 'Nie znaleziono drogi dla rejestrowanego przejścia.');
    }

    return this.repo.createAscent({
      id: `ascent-${crypto.randomUUID()}`,
      routeId: payload.routeId,
      userId,
      style: payload.style,
      attempts: payload.attempts,
      climbedAt: payload.climbedAt,
      perceivedGrade: payload.perceivedGrade,
      rating: payload.rating,
      notes: payload.notes,
    });
  }

  async deleteAscent(ascentId: string, userId: string): Promise<void> {
    const existing = await this.repo.findAscentById(ascentId);
    if (!existing) {
      throw new HttpError(404, 'Nie znaleziono wskazanego przejścia.');
    }

    if (existing.userId !== userId) {
      throw new HttpError(403, 'Możesz usuwać wyłącznie własne przejścia.');
    }

    await this.repo.deleteAscent(ascentId);
  }
}
