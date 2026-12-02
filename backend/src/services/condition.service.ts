import crypto from 'crypto';
import { CragBetaRepository } from '../repositories/repository.interface';
import { ConditionFilters, CragCondition } from '../types';
import { HttpError } from '../utils/errors';
import { CreateConditionPayload } from '../validation/schemas';

export class ConditionService {
  constructor(private readonly repo: CragBetaRepository) {}

  async listConditions(filters?: ConditionFilters): Promise<CragCondition[]> {
    return this.repo.listConditions(filters);
  }

  async listConditionsForCrag(cragId: string): Promise<CragCondition[]> {
    const crag = await this.repo.findCragById(cragId);
    if (!crag) {
      throw new HttpError(404, 'Nie znaleziono wskazanego rejonu wspinaczkowego.');
    }
    return this.repo.listConditions({ cragId });
  }

  async createCondition(
    cragId: string,
    userId: string,
    payload: CreateConditionPayload
  ): Promise<CragCondition> {
    const crag = await this.repo.findCragById(cragId);
    if (!crag) {
      throw new HttpError(404, 'Nie znaleziono wskazanego rejonu wspinaczkowego.');
    }

    return this.repo.createCondition({
      id: `cond-${crypto.randomUUID()}`,
      cragId,
      userId,
      rockStatus: payload.rockStatus,
      friction: payload.friction,
      crowdLevel: payload.crowdLevel,
      temperatureC: payload.temperatureC,
      notes: payload.notes,
    });
  }
}
