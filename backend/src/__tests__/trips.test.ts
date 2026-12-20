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

describe('Climbing Trips & Partner Finder API', () => {
  it('lists seeded trips, filters by cragId/style/status, and computes userJoined for authenticated viewer', async () => {
    const app = createApp(new MemoryRepository());

    const anonRes = await request(app).get('/api/trips');
    expect(anonRes.status).toBe(200);
    expect(anonRes.body).toHaveLength(4);
    expect(anonRes.body.every((t: { userJoined: boolean }) => t.userJoined === false)).toBe(true);

    const kasiaToken = await loginAs(app, 'kasia_wspina');
    const authRes = await request(app)
      .get('/api/trips')
      .set('Authorization', `Bearer ${kasiaToken}`);
    expect(authRes.status).toBe(200);

    const kobylanska = authRes.body.find(
      (t: { id: string }) => t.id === 'trip-kobylanska-weekend'
    );
    const sokoliki = authRes.body.find((t: { id: string }) => t.id === 'trip-sokoliki-trad');
    expect(kobylanska.userJoined).toBe(true);
    expect(kobylanska.spotsTaken).toBe(2);
    expect(sokoliki.userJoined).toBe(false);

    const openRes = await request(app).get('/api/trips?status=open');
    expect(openRes.status).toBe(200);
    expect(openRes.body).toHaveLength(3);

    const fullRes = await request(app).get('/api/trips?status=full');
    expect(fullRes.status).toBe(200);
    expect(fullRes.body).toHaveLength(1);
    expect(fullRes.body[0].id).toBe('trip-podlesice-sport');

    const cragStyleRes = await request(app).get('/api/trips?cragId=crag-ciezkowice&style=boulder');
    expect(cragStyleRes.status).toBe(200);
    expect(cragStyleRes.body).toHaveLength(1);
    expect(cragStyleRes.body[0].id).toBe('trip-ciezkowice-boulders');

    const badFilter = await request(app).get('/api/trips?style=aid');
    expect(badFilter.status).toBe(400);
  });

  it('creates a trip with host auto-joined and validates auth, crag existence, and Zod rules', async () => {
    const app = createApp(new MemoryRepository());

    const unauthRes = await request(app).post('/api/trips').send({
      cragId: 'crag-rzedkowice',
      title: 'Niedziela w Rzędkowicach',
      tripDate: '2025-08-03',
      departureCity: 'Kraków',
      spotsTotal: 4,
      style: 'sport',
    });
    expect(unauthRes.status).toBe(401);

    const token = await loginAs(app, 'kasia_wspina');

    const invalidRes = await request(app)
      .post('/api/trips')
      .set('Authorization', `Bearer ${token}`)
      .send({
        cragId: 'crag-rzedkowice',
        title: 'OK',
        tripDate: '03-08-2025',
        meetingTime: '8am',
        departureCity: 'K',
        spotsTotal: 1,
        style: 'sport',
      });
    expect(invalidRes.status).toBe(400);

    const missingCragRes = await request(app)
      .post('/api/trips')
      .set('Authorization', `Bearer ${token}`)
      .send({
        cragId: 'crag-unknown',
        title: 'Wypad w nieznane',
        tripDate: '2025-08-03',
        departureCity: 'Kraków',
        spotsTotal: 4,
        style: 'sport',
      });
    expect(missingCragRes.status).toBe(404);

    const createRes = await request(app)
      .post('/api/trips')
      .set('Authorization', `Bearer ${token}`)
      .send({
        cragId: 'crag-rzedkowice',
        title: 'Sobotnie przewieszenia pod Okiennikiem',
        tripDate: '2025-08-02',
        meetingTime: '08:15',
        departureCity: 'Kraków',
        spotsTotal: 3,
        minGradePl: 'VI.1',
        maxGradePl: 'VI.4',
        style: 'sport',
        gearNotes: 'Lina 70m, 14 ekspresów',
        description: 'Luźny wyjazd na cały dzień pod Okiennik i Lewy Okap.',
        hostGearBringing: 'Lina 70m, 14 ekspresów',
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body).toMatchObject({
      cragId: 'crag-rzedkowice',
      cragName: 'Rzędkowice',
      hostUserId: 'user-kasia',
      hostDisplayName: 'Kasia Nowak',
      spotsTotal: 3,
      spotsTaken: 1,
      status: 'open',
      userJoined: true,
    });
    expect(createRes.body.participants).toHaveLength(1);
    expect(createRes.body.participants[0]).toMatchObject({
      userId: 'user-kasia',
      role: 'host',
      gearBringing: 'Lina 70m, 14 ekspresów',
    });
  });

  it('handles join until full (409 duplicate & over-capacity) and leave (re-opening full -> open, 400 host leave)', async () => {
    const app = createApp(new MemoryRepository());
    const kasiaToken = await loginAs(app, 'kasia_wspina');
    const martaToken = await loginAs(app, 'marta_boulder');
    const piotrToken = await loginAs(app, 'piotr_trad');

    // trip-sokoliki-trad has spotsTotal=3, spotsTaken=2 (piotr host, tomek climber)
    const joinRes = await request(app)
      .post('/api/trips/trip-sokoliki-trad/join')
      .set('Authorization', `Bearer ${kasiaToken}`)
      .send({ gearBringing: 'Kask, przyrząd, 6 ekspresów' });

    expect(joinRes.status).toBe(200);
    expect(joinRes.body.spotsTaken).toBe(3);
    expect(joinRes.body.status).toBe('full');
    expect(joinRes.body.userJoined).toBe(true);

    // Duplicate join by kasia -> 409
    const dupJoinRes = await request(app)
      .post('/api/trips/trip-sokoliki-trad/join')
      .set('Authorization', `Bearer ${kasiaToken}`)
      .send({});
    expect(dupJoinRes.status).toBe(409);

    // Over-capacity join by marta -> 409
    const fullJoinRes = await request(app)
      .post('/api/trips/trip-sokoliki-trad/join')
      .set('Authorization', `Bearer ${martaToken}`)
      .send({ gearBringing: 'Ekspresy' });
    expect(fullJoinRes.status).toBe(409);

    // Host (piotr) cannot leave own trip -> 400
    const hostLeaveRes = await request(app)
      .post('/api/trips/trip-sokoliki-trad/leave')
      .set('Authorization', `Bearer ${piotrToken}`);
    expect(hostLeaveRes.status).toBe(400);

    // Non-participant (marta) cannot leave -> 404
    const nonMemberLeaveRes = await request(app)
      .post('/api/trips/trip-sokoliki-trad/leave')
      .set('Authorization', `Bearer ${martaToken}`);
    expect(nonMemberLeaveRes.status).toBe(404);

    // Kasia leaves -> re-opens 'full' -> 'open'
    const leaveRes = await request(app)
      .post('/api/trips/trip-sokoliki-trad/leave')
      .set('Authorization', `Bearer ${kasiaToken}`);
    expect(leaveRes.status).toBe(200);
    expect(leaveRes.body.spotsTaken).toBe(2);
    expect(leaveRes.body.status).toBe('open');
    expect(leaveRes.body.userJoined).toBe(false);
  });

  it('enforces host-only DELETE /api/trips/:id', async () => {
    const app = createApp(new MemoryRepository());
    const kasiaToken = await loginAs(app, 'kasia_wspina');
    const tomekToken = await loginAs(app, 'tomek_jura');

    // trip-kobylanska-weekend is hosted by user-kasia
    const forbiddenRes = await request(app)
      .delete('/api/trips/trip-kobylanska-weekend')
      .set('Authorization', `Bearer ${tomekToken}`);
    expect(forbiddenRes.status).toBe(403);

    const deleteRes = await request(app)
      .delete('/api/trips/trip-kobylanska-weekend')
      .set('Authorization', `Bearer ${kasiaToken}`);
    expect(deleteRes.status).toBe(204);

    const secondDelete = await request(app)
      .delete('/api/trips/trip-kobylanska-weekend')
      .set('Authorization', `Bearer ${kasiaToken}`);
    expect(secondDelete.status).toBe(404);
  });
});
