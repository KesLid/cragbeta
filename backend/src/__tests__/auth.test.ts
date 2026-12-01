import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../app';
import { MemoryRepository } from '../repositories/memory.repository';

describe('Health & Auth API', () => {
  it('returns service health status on GET /api/health', async () => {
    const app = createApp(new MemoryRepository());
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.service).toBe('cragbeta-api');
    expect(res.body.storage).toBe('memory');
    expect(typeof res.body.timestamp).toBe('string');
  });

  it('registers a new climber, returns JWT, and allows GET /api/auth/me', async () => {
    const app = createApp(new MemoryRepository());

    const registerRes = await request(app).post('/api/auth/register').send({
      username: 'adam_skala',
      password: 'strongPassword123',
      displayName: 'Adam Skalski',
      homeCrag: 'Rzędkowice',
      heightCm: 179,
      apeIndexCm: 4,
      bio: 'Lubię jurajski wapień.',
    });

    expect(registerRes.status).toBe(201);
    expect(typeof registerRes.body.token).toBe('string');
    expect(registerRes.body.user.username).toBe('adam_skala');
    expect(registerRes.body.user.displayName).toBe('Adam Skalski');
    expect(registerRes.body.user.heightCm).toBe(179);
    expect(registerRes.body.user.apeIndexCm).toBe(4);
    expect(registerRes.body.user.passwordHash).toBeUndefined();

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${registerRes.body.token}`);

    expect(meRes.status).toBe(200);
    expect(meRes.body.id).toBe(registerRes.body.user.id);
    expect(meRes.body.username).toBe('adam_skala');
  });

  it('rejects duplicate username registration with 409', async () => {
    const app = createApp(new MemoryRepository());

    const res = await request(app).post('/api/auth/register').send({
      username: 'kasia_wspina',
      password: 'password123',
      displayName: 'Duplikat',
    });

    expect(res.status).toBe(409);
    expect(res.body.error).toBeTruthy();
  });

  it('rejects invalid registration input with 400 Zod validation errors', async () => {
    const app = createApp(new MemoryRepository());

    const res = await request(app).post('/api/auth/register').send({
      username: 'a',
      password: '123',
      displayName: 'X',
      heightCm: 320,
    });

    expect(res.status).toBe(400);
    expect(Array.isArray(res.body.details)).toBe(true);
    expect(res.body.details.length).toBeGreaterThanOrEqual(3);
  });

  it('logs in seeded demo user and rejects wrong credentials with 401', async () => {
    const app = createApp(new MemoryRepository());

    const okRes = await request(app).post('/api/auth/login').send({
      username: 'kasia_wspina',
      password: 'cragbeta123',
    });

    expect(okRes.status).toBe(200);
    expect(typeof okRes.body.token).toBe('string');
    expect(okRes.body.user.id).toBe('user-kasia');
    expect(okRes.body.user.passwordHash).toBeUndefined();

    const badPassRes = await request(app).post('/api/auth/login').send({
      username: 'kasia_wspina',
      password: 'wrong-password',
    });
    expect(badPassRes.status).toBe(401);

    const unknownUserRes = await request(app).post('/api/auth/login').send({
      username: 'nie_istnieje',
      password: 'cragbeta123',
    });
    expect(unknownUserRes.status).toBe(401);
  });

  it('rejects GET /api/auth/me without or with invalid token (401)', async () => {
    const app = createApp(new MemoryRepository());

    const noTokenRes = await request(app).get('/api/auth/me');
    expect(noTokenRes.status).toBe(401);

    const invalidTokenRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer invalid.jwt.token');
    expect(invalidTokenRes.status).toBe(401);
  });
});
