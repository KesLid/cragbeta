import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../app';
import { MemoryRepository } from '../repositories/memory.repository';

async function getDemoToken(app: ReturnType<typeof createApp>): Promise<string> {
  const res = await request(app).post('/api/auth/login').send({
    username: 'kasia_wspina',
    password: 'cragbeta123',
  });
  return res.body.token as string;
}

describe('Crags & Routes API', () => {
  it('lists all 6 Polish crags on GET /api/crags', async () => {
    const app = createApp(new MemoryRepository());
    const res = await request(app).get('/api/crags');

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(6);
    const names = res.body.map((c: { name: string }) => c.name);
    expect(names).toContain('Dolina Kobylańska');
    expect(names).toContain('Podlesice');
    expect(names).toContain('Rzędkowice');
    expect(names).toContain('Sokoliki');
    expect(names).toContain('Zimny Dół');
    expect(names).toContain('Ciężkowice');
  });

  it('lists seeded routes and filters by cragId, style, and search', async () => {
    const app = createApp(new MemoryRepository());

    const allRes = await request(app).get('/api/routes');
    expect(allRes.status).toBe(200);
    expect(allRes.body.length).toBeGreaterThanOrEqual(12);

    const boulderRes = await request(app).get('/api/routes?style=boulder');
    expect(boulderRes.status).toBe(200);
    expect(boulderRes.body.length).toBeGreaterThanOrEqual(4);
    expect(boulderRes.body.every((r: { style: string }) => r.style === 'boulder')).toBe(true);

    const cragRes = await request(app).get('/api/routes?cragId=crag-sokoliki');
    expect(cragRes.status).toBe(200);
    expect(cragRes.body).toHaveLength(2);
    expect(cragRes.body.every((r: { cragId: string }) => r.cragId === 'crag-sokoliki')).toBe(true);

    const searchRes = await request(app).get('/api/routes?search=Okap');
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.length).toBeGreaterThanOrEqual(2);
  });

  it('rejects invalid style filter with 400 and returns 404 for unknown route id', async () => {
    const app = createApp(new MemoryRepository());

    const invalidFilter = await request(app).get('/api/routes?style=ice');
    expect(invalidFilter.status).toBe(400);

    const missingRoute = await request(app).get('/api/routes/route-does-not-exist');
    expect(missingRoute.status).toBe(404);
  });

  it('returns route details with hydrated aggregates on GET /api/routes/:id', async () => {
    const app = createApp(new MemoryRepository());
    const res = await request(app).get('/api/routes/route-lewy-okap');

    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Lewy Okap');
    expect(res.body.cragName).toBe('Rzędkowice');
    expect(res.body.gradePl).toBe('VI.3');
    expect(res.body.betaCount).toBe(2);
    expect(res.body.ascentsCount).toBe(1);
    expect(res.body.avgRating).toBe(5);
  });

  it('creates a new route when authenticated and rejects unauthenticated/invalid requests', async () => {
    const app = createApp(new MemoryRepository());

    const unauthRes = await request(app).post('/api/routes').send({
      cragId: 'crag-podlesice',
      name: 'Nowa Linia',
      gradePl: 'VI.2',
      gradeFr: '6b+',
      style: 'sport',
      lengthMeters: 20,
      boltsCount: 7,
      rockType: 'Wapień',
      description: 'Techniczna droga w pionie na Górze Zborów.',
    });
    expect(unauthRes.status).toBe(401);

    const token = await getDemoToken(app);

    const badPayloadRes = await request(app)
      .post('/api/routes')
      .set('Authorization', `Bearer ${token}`)
      .send({
        cragId: 'crag-podlesice',
        name: 'A',
        gradePl: 'VI.2',
        gradeFr: '6b+',
        style: 'unknown',
        lengthMeters: -5,
        rockType: 'Wapień',
        description: 'krótki',
      });
    expect(badPayloadRes.status).toBe(400);

    const unknownCragRes = await request(app)
      .post('/api/routes')
      .set('Authorization', `Bearer ${token}`)
      .send({
        cragId: 'crag-nieznany',
        name: 'Tajna Droga',
        gradePl: 'VI.2',
        gradeFr: '6b+',
        style: 'sport',
        lengthMeters: 18,
        boltsCount: 6,
        rockType: 'Wapień',
        description: 'Opis tajnej drogi w nieistniejącym rejonie.',
      });
    expect(unknownCragRes.status).toBe(404);

    const createRes = await request(app)
      .post('/api/routes')
      .set('Authorization', `Bearer ${token}`)
      .send({
        cragId: 'crag-podlesice',
        name: 'Złoty Filar',
        gradePl: 'VI.3+',
        gradeFr: '7a+',
        style: 'sport',
        lengthMeters: 23,
        boltsCount: 8,
        rockType: 'Wapień',
        description: 'Słoneczny filar z ciekawym kruksowym przewinięciem na górze.',
        wallPreset: 'limestone_slab',
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.name).toBe('Złoty Filar');
    expect(createRes.body.cragName).toBe('Podlesice');
    expect(createRes.body.createdBy).toBe('user-kasia');
    expect(createRes.body.ascentsCount).toBe(0);
    expect(createRes.body.avgRating).toBe(0);
  });
});
