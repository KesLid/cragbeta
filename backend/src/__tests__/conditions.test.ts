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

describe('Crag Conditions API', () => {
  it('lists condition reports newest-first across all 6 crags and filters by cragId', async () => {
    const app = createApp(new MemoryRepository());

    const allRes = await request(app).get('/api/conditions');
    expect(allRes.status).toBe(200);
    expect(allRes.body.length).toBeGreaterThanOrEqual(7);

    // Confirm descending reportedAt ordering
    for (let i = 1; i < allRes.body.length; i += 1) {
      expect(allRes.body[i - 1].reportedAt >= allRes.body[i].reportedAt).toBe(true);
    }

    // Confirm all 6 Polish crags have at least one seeded report
    const cragIds = new Set(allRes.body.map((c: { cragId: string }) => c.cragId));
    expect(cragIds.size).toBe(6);

    const kobylanskaRes = await request(app).get('/api/conditions?cragId=crag-kobylanska');
    expect(kobylanskaRes.status).toBe(200);
    expect(kobylanskaRes.body).toHaveLength(2);
    expect(kobylanskaRes.body[0].id).toBe('cond-kobylanska-1');
    expect(kobylanskaRes.body[1].id).toBe('cond-kobylanska-0');
  });

  it('lists conditions for a specific crag and returns 404 for unknown cragId', async () => {
    const app = createApp(new MemoryRepository());

    const okRes = await request(app).get('/api/crags/crag-sokoliki/conditions');
    expect(okRes.status).toBe(200);
    expect(okRes.body).toHaveLength(1);
    expect(okRes.body[0]).toMatchObject({
      cragId: 'crag-sokoliki',
      cragName: 'Sokoliki',
      userDisplayName: 'Piotr Wiśniewski',
      rockStatus: 'dry',
      friction: 'great',
      crowdLevel: 'quiet',
      temperatureC: 14,
    });

    const missingRes = await request(app).get('/api/crags/crag-nieznany/conditions');
    expect(missingRes.status).toBe(404);
  });

  it('creates a crag condition report when authenticated and validates bounds and auth', async () => {
    const app = createApp(new MemoryRepository());

    const unauthRes = await request(app)
      .post('/api/crags/crag-ciezkowice/conditions')
      .send({
        rockStatus: 'dry',
        friction: 'great',
        crowdLevel: 'quiet',
        temperatureC: 15,
      });
    expect(unauthRes.status).toBe(401);

    const token = await loginAs(app, 'marta_boulder');

    // Temperature out of bounds (-30..50)
    const tooColdRes = await request(app)
      .post('/api/crags/crag-ciezkowice/conditions')
      .set('Authorization', `Bearer ${token}`)
      .send({
        rockStatus: 'icy',
        friction: 'poor',
        crowdLevel: 'quiet',
        temperatureC: -35,
      });
    expect(tooColdRes.status).toBe(400);

    const tooHotRes = await request(app)
      .post('/api/crags/crag-ciezkowice/conditions')
      .set('Authorization', `Bearer ${token}`)
      .send({
        rockStatus: 'dry',
        friction: 'poor',
        crowdLevel: 'busy',
        temperatureC: 55,
      });
    expect(tooHotRes.status).toBe(400);

    // Invalid enum values
    const badEnumRes = await request(app)
      .post('/api/crags/crag-ciezkowice/conditions')
      .set('Authorization', `Bearer ${token}`)
      .send({
        rockStatus: 'muddy',
        friction: 'amazing',
        crowdLevel: 'packed',
        temperatureC: 20,
      });
    expect(badEnumRes.status).toBe(400);

    // Unknown crag
    const missingCragRes = await request(app)
      .post('/api/crags/crag-missing/conditions')
      .set('Authorization', `Bearer ${token}`)
      .send({
        rockStatus: 'dry',
        friction: 'good',
        crowdLevel: 'moderate',
        temperatureC: 18,
      });
    expect(missingCragRes.status).toBe(404);

    // Valid report
    const createRes = await request(app)
      .post('/api/crags/crag-ciezkowice/conditions')
      .set('Authorization', `Bearer ${token}`)
      .send({
        rockStatus: 'dry',
        friction: 'great',
        crowdLevel: 'quiet',
        temperatureC: 12,
        notes: 'Piaskowiec w pełni wysechł po wietrznym dniu — idealny warun na Czarownicę!',
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body).toMatchObject({
      cragId: 'crag-ciezkowice',
      cragName: 'Ciężkowice',
      userId: 'user-marta',
      userDisplayName: 'Marta Zielińska',
      rockStatus: 'dry',
      friction: 'great',
      crowdLevel: 'quiet',
      temperatureC: 12,
    });

    // Latest report is first in crag conditions list
    const listRes = await request(app).get('/api/crags/crag-ciezkowice/conditions');
    expect(listRes.status).toBe(200);
    expect(listRes.body[0].id).toBe(createRes.body.id);
    expect(listRes.body).toHaveLength(2);
  });
});
