import crypto from 'crypto';
import { CragBetaRepository } from '../repositories/repository.interface';
import { ProjectFilters, UserProject } from '../types';
import { HttpError } from '../utils/errors';
import { CreateProjectPayload, UpdateProjectPayload } from '../validation/schemas';

export class ProjectService {
  constructor(private readonly repo: CragBetaRepository) {}

  async listProjects(filters?: ProjectFilters): Promise<UserProject[]> {
    return this.repo.listProjects(filters);
  }

  async createProject(userId: string, payload: CreateProjectPayload): Promise<UserProject> {
    const route = await this.repo.findRouteById(payload.routeId);
    if (!route) {
      throw new HttpError(404, 'Nie znaleziono wskazanej drogi dla projektu.');
    }

    const existing = await this.repo.findProjectByUserAndRoute(userId, payload.routeId);
    if (existing) {
      throw new HttpError(409, 'Ta droga znajduje się już na Twojej liście projektów.');
    }

    return this.repo.createProject({
      id: `project-${crypto.randomUUID()}`,
      userId,
      routeId: payload.routeId,
      status: payload.status,
      priority: payload.priority,
      sessionsCount: payload.sessionsCount,
      highpointNote: payload.highpointNote,
      targetDate: payload.targetDate,
    });
  }

  async updateProject(
    projectId: string,
    userId: string,
    payload: UpdateProjectPayload
  ): Promise<UserProject> {
    const existing = await this.repo.findProjectById(projectId);
    if (!existing) {
      throw new HttpError(404, 'Nie znaleziono wskazanego projektu.');
    }

    if (existing.userId !== userId) {
      throw new HttpError(403, 'Możesz edytować wyłącznie własne projekty.');
    }

    const updated = await this.repo.updateProject(projectId, payload);
    if (!updated) {
      throw new HttpError(404, 'Nie znaleziono wskazanego projektu.');
    }
    return updated;
  }

  async deleteProject(projectId: string, userId: string): Promise<void> {
    const existing = await this.repo.findProjectById(projectId);
    if (!existing) {
      throw new HttpError(404, 'Nie znaleziono wskazanego projektu.');
    }

    if (existing.userId !== userId) {
      throw new HttpError(403, 'Możesz usuwać wyłącznie własne projekty.');
    }

    await this.repo.deleteProject(projectId);
  }
}
