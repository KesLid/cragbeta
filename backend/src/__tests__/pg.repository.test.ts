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
});
