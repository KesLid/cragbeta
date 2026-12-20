import crypto from 'crypto';
import { CragBetaRepository } from '../repositories/repository.interface';
import { ClimbingTrip, TripFilters } from '../types';
import { HttpError } from '../utils/errors';
import { CreateTripPayload, JoinTripPayload } from '../validation/schemas';

export class TripService {
  constructor(private readonly repo: CragBetaRepository) {}

  async listTrips(filters?: TripFilters, viewerUserId?: string): Promise<ClimbingTrip[]> {
    return this.repo.listTrips(filters, viewerUserId);
  }

  async createTrip(userId: string, payload: CreateTripPayload): Promise<ClimbingTrip> {
    const crag = await this.repo.findCragById(payload.cragId);
    if (!crag) {
      throw new HttpError(404, 'Nie znaleziono wybranego rejonu wspinaczkowego.');
    }

    return this.repo.createTrip({
      id: `trip-${crypto.randomUUID()}`,
      cragId: payload.cragId,
      hostUserId: userId,
      title: payload.title,
      tripDate: payload.tripDate,
      meetingTime: payload.meetingTime,
      departureCity: payload.departureCity,
      spotsTotal: payload.spotsTotal,
      minGradePl: payload.minGradePl,
      maxGradePl: payload.maxGradePl,
      style: payload.style,
      gearNotes: payload.gearNotes,
      description: payload.description,
      hostGearBringing: payload.hostGearBringing,
    });
  }

  async joinTrip(
    tripId: string,
    userId: string,
    payload: JoinTripPayload
  ): Promise<ClimbingTrip> {
    const result = await this.repo.joinTrip(tripId, userId, payload.gearBringing);
    if (result.outcome === 'not_found') {
      throw new HttpError(404, 'Nie znaleziono wskazanego wypadu w skały.');
    }
    if (result.outcome === 'already_joined') {
      throw new HttpError(409, 'Już bierzesz udział w tym wypadzie.');
    }
    if (result.outcome === 'not_open_or_full') {
      throw new HttpError(409, 'Brak wolnych miejsc lub wypad nie przyjmuje już zapisów.');
    }
    return result.trip;
  }

  async leaveTrip(tripId: string, userId: string): Promise<ClimbingTrip> {
    const result = await this.repo.leaveTrip(tripId, userId);
    if (result.outcome === 'not_found') {
      throw new HttpError(404, 'Nie znaleziono wskazanego wypadu w skały.');
    }
    if (result.outcome === 'host_cannot_leave') {
      throw new HttpError(
        400,
        'Organizator nie może wypisać się z własnego wypadu — zamiast tego usuń wypad.'
      );
    }
    if (result.outcome === 'not_participant') {
      throw new HttpError(404, 'Nie znajdujesz się na liście uczestników tego wypadu.');
    }
    return result.trip;
  }

  async deleteTrip(tripId: string, userId: string): Promise<void> {
    const existing = await this.repo.findTripById(tripId);
    if (!existing) {
      throw new HttpError(404, 'Nie znaleziono wskazanego wypadu w skały.');
    }
    if (existing.hostUserId !== userId) {
      throw new HttpError(403, 'Tylko organizator może usunąć ten wypad.');
    }
    await this.repo.deleteTrip(tripId);
  }
}
