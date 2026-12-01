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

describe('Beta Guides, Votes & Comments API', () => {
  it('lists betas sorted by votesCount and reflects userHasVoted for authenticated viewer', async () => {
    const app = createApp(new MemoryRepository());
    const tomekToken = await loginAs(app, 'tomek_jura');

    const res = await request(app)
      .get('/api/routes/route-lewy-okap/betas')
      .set('Authorization', `Bearer ${tomekToken}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body[0].id).toBe('beta-lewy-okap-kasia');
    expect(res.body[0].votesCount).toBe(3);
    expect(res.body[0].userHasVoted).toBe(true);
    expect(res.body[0].steps).toHaveLength(5);
    expect(res.body[1].id).toBe('beta-lewy-okap-tomek');
    expect(res.body[1].userHasVoted).toBe(false);
  });

  it('creates a new beta guide with normalized steps and validates hold coordinates', async () => {
    const app = createApp(new MemoryRepository());
    const token = await loginAs(app, 'marta_boulder');

    const invalidRes = await request(app)
      .post('/api/routes/route-biala-dama/betas')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Zła beta',
        summary: 'Współrzędna holdX poza zakresem 0..100.',
        keyTags: ['test'],
        steps: [
          {
            stepNumber: 1,
            holdX: 120,
            holdY: 50,
            limb: 'LH',
            holdType: 'krawądka',
            description: 'Nieprawidłowy chwyt poza ścianą.',
          },
        ],
      });
    expect(invalidRes.status).toBe(400);

    const createRes = await request(app)
      .post('/api/routes/route-biala-dama/betas')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Statyczna sekwencja z wysoką piętą',
        summary: 'Pozwala utrzymać równowagę w kluczowym pasażu po małych krawądkach.',
        keyTags: ['podhaczenie pięty', 'statycznie'],
        steps: [
          {
            stepNumber: 2,
            holdX: 60,
            holdY: 35,
            limb: 'RH',
            holdType: 'krawądka',
            description: 'Sięgnij prawą ręką do małej krawądki pod kruksem.',
          },
          {
            stepNumber: 1,
            holdX: 35,
            holdY: 68,
            limb: 'LF',
            holdType: 'stopień',
            description: 'Zahacz lewą piętę na wyraźnym kancie płyty.',
          },
        ],
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.routeId).toBe('route-biala-dama');
    expect(createRes.body.userDisplayName).toBe('Marta Zielińska');
    expect(createRes.body.steps).toHaveLength(2);
    expect(createRes.body.steps[0].stepNumber).toBe(1);
    expect(createRes.body.steps[0].limb).toBe('LF');
    expect(createRes.body.steps[1].stepNumber).toBe(2);
  });

  it('toggles beta votes idempotently per user and returns 404 for unknown beta', async () => {
    const app = createApp(new MemoryRepository());
    const kasiaToken = await loginAs(app, 'kasia_wspina');

    // Kasia has not voted on beta-lewy-okap-tomek yet (votesCount = 1)
    const upvoteRes = await request(app)
      .post('/api/betas/beta-lewy-okap-tomek/vote')
      .set('Authorization', `Bearer ${kasiaToken}`);
    expect(upvoteRes.status).toBe(200);
    expect(upvoteRes.body.votesCount).toBe(2);
    expect(upvoteRes.body.userHasVoted).toBe(true);

    // Second toggle removes the vote
    const unvoteRes = await request(app)
      .post('/api/betas/beta-lewy-okap-tomek/vote')
      .set('Authorization', `Bearer ${kasiaToken}`);
    expect(unvoteRes.status).toBe(200);
    expect(unvoteRes.body.votesCount).toBe(1);
    expect(unvoteRes.body.userHasVoted).toBe(false);

    const missingBetaRes = await request(app)
      .post('/api/betas/beta-missing/vote')
      .set('Authorization', `Bearer ${kasiaToken}`);
    expect(missingBetaRes.status).toBe(404);
  });

  it('lists and posts comments on a beta guide and rejects empty body', async () => {
    const app = createApp(new MemoryRepository());
    const piotrToken = await loginAs(app, 'piotr_trad');

    const initialRes = await request(app).get('/api/betas/beta-lewy-okap-kasia/comments');
    expect(initialRes.status).toBe(200);
    expect(initialRes.body).toHaveLength(2);

    const emptyRes = await request(app)
      .post('/api/betas/beta-lewy-okap-kasia/comments')
      .set('Authorization', `Bearer ${piotrToken}`)
      .send({ body: '    ' });
    expect(emptyRes.status).toBe(400);

    const postRes = await request(app)
      .post('/api/betas/beta-lewy-okap-kasia/comments')
      .set('Authorization', `Bearer ${piotrToken}`)
      .send({ body: 'Sprawdziłem dziś rano — stopień pod okapem trzyma super!' });
    expect(postRes.status).toBe(201);
    expect(postRes.body.userDisplayName).toBe('Piotr Wiśniewski');

    const updatedRes = await request(app).get('/api/betas/beta-lewy-okap-kasia/comments');
    expect(updatedRes.status).toBe(200);
    expect(updatedRes.body).toHaveLength(3);
  });
});
