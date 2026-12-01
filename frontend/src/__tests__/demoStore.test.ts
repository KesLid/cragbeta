import { beforeEach, describe, expect, it } from 'vitest';
import { normalizeApiBaseUrl } from '../api/client';
import { DEMO_STORAGE_KEY, DemoStore } from '../api/demoStore';

describe('DemoStore localStorage repository', () => {
  beforeEach(() => {
    window.localStorage.removeItem(DEMO_STORAGE_KEY);
  });

  it('seeds authentic Polish crags, routes, betas, and persists mutations across reloads', () => {
    const store = new DemoStore();
    expect(store.getCrags().length).toBeGreaterThanOrEqual(6);
    expect(store.getRoutes().length).toBeGreaterThanOrEqual(12);

    const created = store.createRoute({
      cragId: 'crag-kobylanska',
      name: 'Testowy Filar',
      gradePl: 'VI.3',
      gradeFr: '6c+',
      style: 'sport',
      lengthMeters: 21,
      boltsCount: 8,
      rockType: 'Wapień jurajski',
      description: 'Nowa droga testowa.',
      wallPreset: 'limestone_slab',
    });

    // Reload fresh store from localStorage
    const reloaded = new DemoStore();
    const fetched = reloaded.getRouteById(created.id);
    expect(fetched).not.toBeNull();
    expect(fetched?.name).toBe('Testowy Filar');
    expect(fetched?.cragName).toBe('Dolina Kobylańska');
  });

  it('logs and deletes own ascents and updates user stats', () => {
    const store = new DemoStore();
    const activeUser = store.getActiveUser();
    const initialCount = store.getAscents({ userId: activeUser.id }).length;

    const ascent = store.createAscent({
      routeId: 'route-lewitacja',
      style: 'Flash',
      attempts: 1,
      climbedAt: '2025-06-01',
      perceivedGrade: 'VI.3',
      rating: 5,
      notes: 'Świetna beta!',
    });

    expect(store.getAscents({ userId: activeUser.id }).length).toBe(initialCount + 1);
    expect(store.getUserStats(activeUser.id).totalAscents).toBe(initialCount + 1);

    store.deleteAscent(ascent.id);
    expect(store.getAscents({ userId: activeUser.id }).length).toBe(initialCount);
  });

  it('creates betas, toggles upvotes, and appends comments', () => {
    const store = new DemoStore();
    const beta = store.createBeta('route-lewitacja', {
      title: 'Nowa beta z testu',
      summary: 'Testowa sekwencja',
      keyTags: ['dynamicznie', 'płyta'],
      steps: [
        {
          stepNumber: 1,
          holdX: 40,
          holdY: 75,
          limb: 'LH',
          holdType: 'krawądka',
          description: 'Złap krawądkę.',
        },
        {
          stepNumber: 2,
          holdX: 55,
          holdY: 45,
          limb: 'RH',
          holdType: 'klamka',
          description: 'Strzał do klamki.',
        },
      ],
    });

    expect(beta.votesCount).toBe(1);
    expect(beta.userHasVoted).toBe(true);

    // Toggle vote off then back on
    const unvoted = store.toggleBetaVote(beta.id);
    expect(unvoted.votesCount).toBe(0);
    expect(unvoted.userHasVoted).toBe(false);

    const revoted = store.toggleBetaVote(beta.id);
    expect(revoted.votesCount).toBe(1);
    expect(revoted.userHasVoted).toBe(true);

    // Add comment
    const comment = store.createComment(beta.id, 'Super patent, sprawdziło się!');
    expect(comment.body).toBe('Super patent, sprawdziło się!');
    expect(store.getComments(beta.id)).toHaveLength(1);
  });

  it('registers a new local climber profile and supports resetting demo data', () => {
    const store = new DemoStore();
    const newUser = store.registerUser({
      username: 'jan_wspin',
      displayName: 'Jan Górski',
      homeCrag: 'Sokoliki',
      heightCm: 180,
      apeIndexCm: 3,
      bio: 'Rysy i bouldery.',
    });

    expect(store.getActiveUser().id).toBe(newUser.id);
    expect(store.getUsers().some((u) => u.username === 'jan_wspin')).toBe(true);

    store.reset();
    expect(store.getUsers().some((u) => u.username === 'jan_wspin')).toBe(false);
    expect(store.getActiveUser().id).toBe('user-kasia');
  });

  it('normalizes VITE_API_URL by stripping trailing slashes and optional /api suffix', () => {
    expect(normalizeApiBaseUrl('http://127.0.0.1:3001/')).toBe('http://127.0.0.1:3001');
    expect(normalizeApiBaseUrl('http://127.0.0.1:3001/api')).toBe('http://127.0.0.1:3001');
    expect(normalizeApiBaseUrl('http://127.0.0.1:3001/api/')).toBe('http://127.0.0.1:3001');
    expect(normalizeApiBaseUrl('')).toBe('');
    expect(normalizeApiBaseUrl(undefined)).toBe('');
  });
});
