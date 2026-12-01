import crypto from 'crypto';
import { CragBetaRepository } from '../repositories/repository.interface';
import { BetaGuide, Comment } from '../types';
import { HttpError } from '../utils/errors';
import { CreateBetaPayload, CreateCommentPayload } from '../validation/schemas';

export class BetaService {
  constructor(private readonly repo: CragBetaRepository) {}

  async listBetasForRoute(routeId: string, viewerUserId?: string): Promise<BetaGuide[]> {
    const route = await this.repo.findRouteById(routeId);
    if (!route) {
      throw new HttpError(404, 'Nie znaleziono wskazanej drogi.');
    }
    return this.repo.listBetasForRoute(routeId, viewerUserId);
  }

  async createBeta(routeId: string, userId: string, payload: CreateBetaPayload): Promise<BetaGuide> {
    const route = await this.repo.findRouteById(routeId);
    if (!route) {
      throw new HttpError(404, 'Nie znaleziono wskazanej drogi.');
    }

    const normalizedSteps = [...payload.steps]
      .sort((a, b) => a.stepNumber - b.stepNumber)
      .map((step, index) => ({
        ...step,
        stepNumber: index + 1,
      }));

    return this.repo.createBetaGuide({
      id: `beta-${crypto.randomUUID()}`,
      routeId,
      userId,
      title: payload.title,
      summary: payload.summary,
      keyTags: payload.keyTags,
      steps: normalizedSteps,
    });
  }

  async toggleVote(betaId: string, userId: string): Promise<BetaGuide> {
    const result = await this.repo.toggleBetaVote(betaId, userId);
    if (!result) {
      throw new HttpError(404, 'Nie znaleziono wskazanej bety.');
    }

    const updated = await this.repo.findBetaById(betaId, userId);
    if (!updated) {
      throw new HttpError(404, 'Nie znaleziono wskazanej bety.');
    }
    return updated;
  }

  async listComments(betaId: string): Promise<Comment[]> {
    const beta = await this.repo.findBetaById(betaId);
    if (!beta) {
      throw new HttpError(404, 'Nie znaleziono wskazanej bety.');
    }
    return this.repo.listCommentsForBeta(betaId);
  }

  async createComment(
    betaId: string,
    userId: string,
    payload: CreateCommentPayload
  ): Promise<Comment> {
    const beta = await this.repo.findBetaById(betaId);
    if (!beta) {
      throw new HttpError(404, 'Nie znaleziono wskazanej bety.');
    }

    return this.repo.createComment({
      id: `comment-${crypto.randomUUID()}`,
      betaId,
      userId,
      body: payload.body,
    });
  }
}
