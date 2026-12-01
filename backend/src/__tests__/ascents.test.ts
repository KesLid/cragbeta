import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../app';
import { MemoryRepository } from '../repositories/memory.repository';

async function loginAs(
  app: ReturnType<typeof createApp>,
  username: string
): Promise<string> {
  const res = await request(app).post('/api/auth/login').send({
    username,
    password: 'cragbeta123',
  });
  return res.body.token as string;
}

describe('Ascents API', () => {
  it('lists and filters ascents by userId and routeId', async () => {
    const app = createApp(new MemoryRepository());

    const byUserRes = await request(app).get('/api/ascents?userId=user-kasia');
    expect(byUserRes.status).toBe(200);
    expect(byUserRes.body).toHaveLength(5);
    expect(byUserRes.body.every((a: { userId: string }) => a.userId === 'user-kasia')).toBe(true);

    const byRouteRes = await request(app).get('/api/ascents?routeId=route-zimny-okap');
    expect(byRouteRes.status).toBe(200);
    expect(byRouteRes.body).toHaveLength(2);
  });

  it('logs a new ascent and updates route aggregates', async () => {
    const app = createApp(new MemoryRepository());
    const token = await loginAs(app, 'kasia_wspina');

    const createRes = await request(app)
      .post('/api/ascents')
      .set('Authorization', `Bearer ${token}`)
      .send({
        routeId: 'route-sokolikowy-kant',
        style: 'Flash',
        attempts: 1,
        climbedAt: '2025-06-10',
        perceivedGrade: 'VI.3+',
        rating: 4,
        notes: 'Świetna ekspozycja na granitowym kancie!',
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.routeName).toBe('Sokolikowy Kant');
    expect(createRes.body.cragName).toBe('Sokoliki');
    expect(createRes.body.userDisplayName).toBe('Kasia Nowak');
    expect(createRes.body.style).toBe('Flash');

    const routeRes = await request(app).get('/api/routes/route-sokolikowy-kant');
    expect(routeRes.status).toBe(200);
    expect(routeRes.body.ascentsCount).toBe(2);
    expect(routeRes.body.avgRating).toBe(4.5);
  });

  it('validates ascent payload (400), missing route (404), and auth (401)', async () => {
    const app = createApp(new MemoryRepository());

    const unauthRes = await request(app).post('/api/ascents').send({
      routeId: 'route-lewy-okap',
      style: 'RP',
      attempts: 2,
      climbedAt: '2025-06-10',
      perceivedGrade: 'VI.3',
      rating: 5,
    });
    expect(unauthRes.status).toBe(401);

    const token = await loginAs(app, 'kasia_wspina');

    const invalidRatingRes = await request(app)
      .post('/api/ascents')
      .set('Authorization', `Bearer ${token}`)
      .send({
        routeId: 'route-lewy-okap',
        style: 'RP',
        attempts: 2,
        climbedAt: '10-06-2025',
        perceivedGrade: 'VI.3',
        rating: 6,
      });
    expect(invalidRatingRes.status).toBe(400);

    const missingRouteRes = await request(app)
      .post('/api/ascents')
      .set('Authorization', `Bearer ${token}`)
      .send({
        routeId: 'route-missing',
        style: 'OS',
        attempts: 1,
        climbedAt: '2025-06-10',
        perceivedGrade: 'VI.2',
        rating: 4,
      });
    expect(missingRouteRes.status).toBe(404);
  });

  it('enforces ownership on DELETE /api/ascents/:id', async () => {
    const app = createApp(new MemoryRepository());
    const kasiaToken = await loginAs(app, 'kasia_wspina');
    const tomekToken = await loginAs(app, 'tomek_jura');

    // ascent-1 belongs to user-kasia
    const forbiddenRes = await request(app)
      .delete('/api/ascents/ascent-1')
      .set('Authorization', `Bearer ${tomekToken}`);
    expect(forbiddenRes.status).toBe(403);

    const deleteRes = await request(app)
      .delete('/api/ascents/ascent-1')
      .set('Authorization', `Bearer ${kasiaToken}`);
    expect(deleteRes.status).toBe(204);

    const secondDeleteRes = await request(app)
      .delete('/api/ascents/ascent-1')
      .set('Authorization', `Bearer ${kasiaToken}`);
    expect(secondDeleteRes.status).toBe(404);
  });
});
