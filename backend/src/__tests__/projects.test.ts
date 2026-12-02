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

describe('User Projects API', () => {
  it('lists seeded projects and filters by userId and status', async () => {
    const app = createApp(new MemoryRepository());

    const allRes = await request(app).get('/api/projects');
    expect(allRes.status).toBe(200);
    expect(allRes.body).toHaveLength(6);

    const kasiaRes = await request(app).get('/api/projects?userId=user-kasia');
    expect(kasiaRes.status).toBe(200);
    expect(kasiaRes.body).toHaveLength(4);
    expect(kasiaRes.body.every((p: { userId: string }) => p.userId === 'user-kasia')).toBe(true);

    const closeRes = await request(app).get('/api/projects?userId=user-kasia&status=close');
    expect(closeRes.status).toBe(200);
    expect(closeRes.body).toHaveLength(1);
    expect(closeRes.body[0]).toMatchObject({
      id: 'project-1',
      routeName: 'Krakowski Desant',
      routeGradePl: 'VI.4',
      routeGradeFr: '7b+',
      cragId: 'crag-kobylanska',
      cragName: 'Dolina Kobylańska',
      status: 'close',
      priority: 1,
    });

    const badFilterRes = await request(app).get('/api/projects?status=abandoned');
    expect(badFilterRes.status).toBe(400);
  });

  it('creates a project, rejects duplicate (userId, routeId) with 409, and validates input', async () => {
    const app = createApp(new MemoryRepository());

    const unauthRes = await request(app).post('/api/projects').send({
      routeId: 'route-rysa-gorczyca',
    });
    expect(unauthRes.status).toBe(401);

    const token = await loginAs(app, 'kasia_wspina');

    const badPayloadRes = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${token}`)
      .send({
        routeId: 'route-rysa-gorczyca',
        priority: 5,
        sessionsCount: -2,
        targetDate: '15-07-2025',
      });
    expect(badPayloadRes.status).toBe(400);

    const unknownRouteRes = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${token}`)
      .send({
        routeId: 'route-nie-istnieje',
      });
    expect(unknownRouteRes.status).toBe(404);

    // Kasia already has route-krakowski-desant in seeded projects
    const duplicateRes = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${token}`)
      .send({
        routeId: 'route-krakowski-desant',
      });
    expect(duplicateRes.status).toBe(409);

    const createRes = await request(app)
      .post('/api/projects')
      .set('Authorization', `Bearer ${token}`)
      .send({
        routeId: 'route-rysa-gorczyca',
        status: 'working',
        priority: 1,
        sessionsCount: 2,
        highpointNote: 'Dobrze siedzą kliny na dłonie w środku rysy.',
        targetDate: '2025-09-01',
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body).toMatchObject({
      userId: 'user-kasia',
      routeId: 'route-rysa-gorczyca',
      routeName: 'Rysa Gorczyca',
      routeGradePl: 'VI.2',
      routeGradeFr: '6b+',
      cragId: 'crag-sokoliki',
      cragName: 'Sokoliki',
      status: 'working',
      priority: 1,
      sessionsCount: 2,
      targetDate: '2025-09-01',
    });
  });

  it('enforces owner-only PATCH and DELETE on projects and supports clearing targetDate', async () => {
    const app = createApp(new MemoryRepository());
    const kasiaToken = await loginAs(app, 'kasia_wspina');
    const tomekToken = await loginAs(app, 'tomek_jura');

    // project-1 belongs to user-kasia
    const forbiddenPatch = await request(app)
      .patch('/api/projects/project-1')
      .set('Authorization', `Bearer ${tomekToken}`)
      .send({ sessionsCount: 10 });
    expect(forbiddenPatch.status).toBe(403);

    const emptyPatch = await request(app)
      .patch('/api/projects/project-1')
      .set('Authorization', `Bearer ${kasiaToken}`)
      .send({});
    expect(emptyPatch.status).toBe(400);

    const patchRes = await request(app)
      .patch('/api/projects/project-1')
      .set('Authorization', `Bearer ${kasiaToken}`)
      .send({
        status: 'sent',
        sessionsCount: 5,
        highpointNote: 'Zrobione RP w świetnym stylu!',
        targetDate: null,
      });
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.status).toBe('sent');
    expect(patchRes.body.sessionsCount).toBe(5);
    expect(patchRes.body.highpointNote).toBe('Zrobione RP w świetnym stylu!');
    expect(patchRes.body.targetDate).toBeNull();

    const forbiddenDelete = await request(app)
      .delete('/api/projects/project-1')
      .set('Authorization', `Bearer ${tomekToken}`);
    expect(forbiddenDelete.status).toBe(403);

    const deleteRes = await request(app)
      .delete('/api/projects/project-1')
      .set('Authorization', `Bearer ${kasiaToken}`);
    expect(deleteRes.status).toBe(204);

    const secondDelete = await request(app)
      .delete('/api/projects/project-1')
      .set('Authorization', `Bearer ${kasiaToken}`);
    expect(secondDelete.status).toBe(404);
  });
});
