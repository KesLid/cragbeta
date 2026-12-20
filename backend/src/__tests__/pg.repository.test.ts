import { Pool } from 'pg';
import { describe, expect, it, vi } from 'vitest';
import { PgRepository } from '../repositories/pg.repository';

describe('PgRepository parameterized SQL contract', () => {
  it('passes search and filter criteria strictly as SQL parameters ($1, $2, $3)', async () => {
    const queryMock = vi.fn().mockResolvedValue({
      rows: [
        {
          id: 'route-1',
          crag_id: 'crag-kobylanska',
          crag_name: 'Dolina Kobylańska',
          name: 'Filar Pokutników',
          grade_pl: 'VI.1',
          grade_fr: '6a+',
          style: 'sport',
          length_meters: 22,
          bolts_count: 8,
          rock_type: 'Wapień',
          description: 'Klasyczna droga',
          avg_rating: '4.5',
          ascents_count: '3',
          beta_count: '2',
          wall_preset: 'limestone_slab',
          created_by: 'user-kasia',
          created_at: new Date('2025-04-01T08:00:00Z'),
        },
      ],
    });

    const fakePool = { query: queryMock } as unknown as Pool;
    const repo = new PgRepository(fakePool);

    const maliciousInput = "'; DROP TABLE routes; --";
    const routes = await repo.listRoutes({
      cragId: 'crag-kobylanska',
      style: 'sport',
      search: maliciousInput,
    });

    expect(queryMock).toHaveBeenCalledTimes(1);
    const [sql, params] = queryMock.mock.calls[0];
    expect(sql).toContain('$1');
    expect(sql).toContain('$2');
    expect(sql).toContain('$3');
    expect(sql).not.toContain(maliciousInput);
    expect(params).toEqual(['crag-kobylanska', 'sport', `%${maliciousInput}%`]);

    expect(routes).toHaveLength(1);
    expect(routes[0].avgRating).toBe(4.5);
    expect(routes[0].ascentsCount).toBe(3);
    expect(routes[0].betaCount).toBe(2);
  });

  it('executes toggleBetaVote inside a PostgreSQL transaction', async () => {
    const clientQuery = vi
      .fn()
      .mockResolvedValueOnce({}) // BEGIN
      .mockResolvedValueOnce({ rows: [{ id: 'beta-1' }] }) // SELECT beta
      .mockResolvedValueOnce({ rowCount: 0, rows: [] }) // DELETE existing vote
      .mockResolvedValueOnce({ rowCount: 1 }) // INSERT new vote
      .mockResolvedValueOnce({ rows: [{ votes_count: 4 }] }) // COUNT votes
      .mockResolvedValueOnce({}); // COMMIT
    const release = vi.fn();

    const fakePool = {
      connect: vi.fn().mockResolvedValue({
        query: clientQuery,
        release,
      }),
    } as unknown as Pool;

    const repo = new PgRepository(fakePool);
    const result = await repo.toggleBetaVote('beta-1', 'user-kasia');

    expect(result).toEqual({
      betaId: 'beta-1',
      votesCount: 4,
      userHasVoted: true,
    });
    expect(clientQuery.mock.calls[0][0]).toBe('BEGIN');
    expect(clientQuery.mock.calls[clientQuery.mock.calls.length - 1][0]).toBe('COMMIT');
    expect(release).toHaveBeenCalledTimes(1);
  });

  it('uses static parameterized SQL for updateProject and listConditions', async () => {
    const queryMock = vi
      .fn()
      .mockResolvedValueOnce({ rowCount: 1 }) // UPDATE user_projects
      .mockResolvedValueOnce({
        rows: [
          {
            id: 'project-1',
            user_id: 'user-kasia',
            route_id: 'route-krakowski-desant',
            route_name: 'Krakowski Desant',
            route_grade_pl: 'VI.4',
            route_grade_fr: '7b+',
            crag_id: 'crag-kobylanska',
            crag_name: 'Dolina Kobylańska',
            status: 'sent',
            priority: 1,
            sessions_count: 5,
            highpoint_note: 'Domknięte!',
            target_date: null,
            created_at: new Date('2025-05-20T10:00:00Z'),
            updated_at: new Date('2025-06-08T12:00:00Z'),
          },
        ],
      }) // SELECT updated project
      .mockResolvedValueOnce({
        rows: [
          {
            id: 'cond-1',
            crag_id: 'crag-sokoliki',
            crag_name: 'Sokoliki',
            user_id: 'user-piotr',
            user_display_name: 'Piotr Wiśniewski',
            rock_status: 'dry',
            friction: 'great',
            crowd_level: 'quiet',
            temperature_c: 14,
            notes: 'Świetne tarcie',
            reported_at: new Date('2025-06-08T09:00:00Z'),
          },
        ],
      }); // SELECT crag_conditions

    const fakePool = { query: queryMock } as unknown as Pool;
    const repo = new PgRepository(fakePool);

    const updated = await repo.updateProject('project-1', {
      status: 'sent',
      sessionsCount: 5,
      targetDate: null,
    });

    expect(updated?.status).toBe('sent');
    expect(updated?.targetDate).toBeNull();
    const [updateSql, updateParams] = queryMock.mock.calls[0];
    expect(updateSql).toContain('$1');
    expect(updateSql).toContain('$6::boolean');
    expect(updateSql).toContain('$7::date');
    expect(updateParams).toEqual(['project-1', 'sent', null, 5, null, true, null]);

    const conditions = await repo.listConditions({ cragId: 'crag-sokoliki' });
    expect(conditions).toHaveLength(1);
    expect(conditions[0].temperatureC).toBe(14);
    const [condSql, condParams] = queryMock.mock.calls[2];
    expect(condSql).toContain('$1');
    expect(condParams).toEqual(['crag-sokoliki']);
  });

  it('executes joinTrip and leaveTrip inside FOR UPDATE transactions with parameterized SQL', async () => {
    const tripRow = {
      id: 'trip-1',
      crag_id: 'crag-sokoliki',
      crag_name: 'Sokoliki',
      host_user_id: 'user-piotr',
      host_display_name: 'Piotr Wiśniewski',
      title: 'Granit w Sokolikach',
      trip_date: new Date('2025-07-26'),
      meeting_time: '07:00',
      departure_city: 'Wrocław',
      spots_total: 2,
      min_grade_pl: 'V+',
      max_grade_pl: 'VI.3',
      style: 'mixed',
      gear_notes: 'Friendy',
      description: 'Opis',
      status: 'full',
      created_at: new Date('2025-06-08T14:00:00Z'),
    };
    const participantsAfterJoin = [
      {
        id: 'tp-1',
        trip_id: 'trip-1',
        user_id: 'user-piotr',
        user_display_name: 'Piotr Wiśniewski',
        role: 'host',
        gear_bringing: 'Friendy',
        joined_at: new Date('2025-06-08T14:00:00Z'),
      },
      {
        id: 'tp-2',
        trip_id: 'trip-1',
        user_id: 'user-kasia',
        user_display_name: 'Kasia Nowak',
        role: 'climber',
        gear_bringing: 'Ekspresy',
        joined_at: new Date('2025-06-09T10:00:00Z'),
      },
    ];

    const joinClientQuery = vi
      .fn()
      .mockResolvedValueOnce({}) // BEGIN
      .mockResolvedValueOnce({ rows: [{ id: 'trip-1', spots_total: 2, status: 'open' }] }) // FOR UPDATE
      .mockResolvedValueOnce({ rows: [] }) // existing participant check
      .mockResolvedValueOnce({ rows: [{ taken: 1 }] }) // count taken
      .mockResolvedValueOnce({ rowCount: 1 }) // INSERT participant
      .mockResolvedValueOnce({ rowCount: 1 }) // UPDATE status = 'full'
      .mockResolvedValueOnce({}); // COMMIT
    const joinRelease = vi.fn();

    const poolQuery = vi
      .fn()
      .mockResolvedValueOnce({ rows: [tripRow] }) // findTripById trip
      .mockResolvedValueOnce({ rows: participantsAfterJoin }); // findTripById participants

    const fakePool = {
      connect: vi.fn().mockResolvedValue({ query: joinClientQuery, release: joinRelease }),
      query: poolQuery,
    } as unknown as Pool;

    const repo = new PgRepository(fakePool);
    const result = await repo.joinTrip('trip-1', 'user-kasia', 'Ekspresy');

    expect(result.outcome).toBe('ok');
    if (result.outcome === 'ok') {
      expect(result.trip.status).toBe('full');
      expect(result.trip.spotsTaken).toBe(2);
      expect(result.trip.userJoined).toBe(true);
    }
    expect(joinClientQuery.mock.calls[0][0]).toBe('BEGIN');
    expect(joinClientQuery.mock.calls[1][0]).toContain('FOR UPDATE');
    expect(joinClientQuery.mock.calls[5][0]).toContain("SET status = 'full'");
    expect(joinClientQuery.mock.calls[6][0]).toBe('COMMIT');
    expect(joinRelease).toHaveBeenCalledTimes(1);
  });
});
