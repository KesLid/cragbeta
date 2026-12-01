import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../app';
import { MemoryRepository } from '../repositories/memory.repository';

describe('User Stats & Grade Pyramid API', () => {
  it('computes grade pyramid, style breakdown, total meters, and hardest route for seeded climber', async () => {
    const app = createApp(new MemoryRepository());

    const res = await request(app).get('/api/stats/user/user-tomek');
    expect(res.status).toBe(200);
    expect(res.body.userId).toBe('user-tomek');
    expect(res.body.totalAscents).toBe(5);
    expect(res.body.uniqueRoutes).toBe(5);
    expect(res.body.totalMeters).toBe(20 + 22 + 21 + 24 + 22);
    expect(res.body.hardestRoute).toMatchObject({
      routeId: 'route-krolowa-rzedkowic',
      routeName: 'Królowa Rzędkowic',
      gradePl: 'VI.5',
      style: 'RP',
    });
    expect(res.body.styleBreakdown).toEqual({
      OS: 2,
      Flash: 0,
      RP: 3,
      PP: 0,
      TR: 0,
    });

    // Pyramid sorted hardest to easiest
    const gradesOrder = res.body.pyramid.map((row: { gradePl: string }) => row.gradePl);
    expect(gradesOrder).toEqual(['VI.5', 'VI.4+', 'VI.4', 'VI.2+', 'VI.1']);
  });

  it('returns empty stats for newly registered climber and updates after logging an ascent', async () => {
    const app = createApp(new MemoryRepository());

    const reg = await request(app).post('/api/auth/register').send({
      username: 'nowy_wspinacz',
      password: 'password123',
      displayName: 'Nowy Wspinacz',
    });
    const userId = reg.body.user.id as string;
    const token = reg.body.token as string;

    const emptyStats = await request(app).get(`/api/stats/user/${userId}`);
    expect(emptyStats.status).toBe(200);
    expect(emptyStats.body.totalAscents).toBe(0);
    expect(emptyStats.body.totalMeters).toBe(0);
    expect(emptyStats.body.hardestRoute).toBeNull();
    expect(emptyStats.body.pyramid).toEqual([]);

    await request(app)
      .post('/api/ascents')
      .set('Authorization', `Bearer ${token}`)
      .send({
        routeId: 'route-biala-dama',
        style: 'OS',
        attempts: 1,
        climbedAt: '2025-06-15',
        perceivedGrade: 'VI.4+',
        rating: 5,
        notes: 'Życiowy OS!',
      });

    const updatedStats = await request(app).get(`/api/stats/user/${userId}`);
    expect(updatedStats.status).toBe(200);
    expect(updatedStats.body.totalAscents).toBe(1);
    expect(updatedStats.body.totalMeters).toBe(22);
    expect(updatedStats.body.hardestRoute.gradePl).toBe('VI.4+');
    expect(updatedStats.body.styleBreakdown.OS).toBe(1);
    expect(updatedStats.body.pyramid).toHaveLength(1);
    expect(updatedStats.body.pyramid[0]).toMatchObject({
      gradePl: 'VI.4+',
      count: 1,
      styles: { OS: 1 },
    });
  });

  it('returns 404 for unknown userId', async () => {
    const app = createApp(new MemoryRepository());
    const res = await request(app).get('/api/stats/user/user-missing');
    expect(res.status).toBe(404);
  });
});
