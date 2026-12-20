import { describe, expect, it } from 'vitest';
import { VALID_CARD, aTestBackend } from './testing/testBackend.js';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

describe('API : métriques', () => {
  it('GET /metrics liste les métriques avec leur sens de comparaison', async () => {
    const { api } = aTestBackend();

    const response = await api.get('/metrics');

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(5);
    expect(response.body).toContainEqual({
      code: 'TEST_COVERAGE',
      label: 'Couverture de test',
      unit: '%',
      comparison: 'AT_LEAST',
    });
  });
});

describe('API : création de fiche', () => {
  it('POST /cards crée une fiche au niveau 1 (201)', async () => {
    const { api } = aTestBackend();

    const response = await api.post('/cards').send(VALID_CARD);

    expect(response.status).toBe(201);
    expect(response.body).toEqual({ ...VALID_CARD, id: expect.stringMatching(UUID), level: 'LEVEL_1', lastReviewDate: null });
  });

  it('accepte une fiche sans tags', async () => {
    const { api } = aTestBackend();

    const response = await api.post('/cards').send({ module: 'src/a.ts', metric: 'TEST_COVERAGE', threshold: 80 });

    expect(response.status).toBe(201);
    expect(response.body.tags).toEqual([]);
  });

  it.each([
    ['module vide', { ...VALID_CARD, module: '  ' }],
    ['métrique inconnue', { ...VALID_CARD, metric: 'LINES_OF_CODE' }],
    ['seuil nul', { ...VALID_CARD, threshold: 0 }],
    ['seuil non numérique', { ...VALID_CARD, threshold: '10' }],
    ['module manquant', { metric: 'TEST_COVERAGE', threshold: 80 }],
    ['tags invalides', { ...VALID_CARD, tags: 'back' }],
    ['corps qui n’est pas un objet', [VALID_CARD]],
  ])('refuse une saisie invalide : %s (400)', async (_case, body) => {
    const { api } = aTestBackend();

    const response = await api.post('/cards').send(body);

    expect(response.status).toBe(400);
    expect(response.body.message).toEqual(expect.any(String));
  });

  it('refuse un JSON mal formé (400)', async () => {
    const { api } = aTestBackend();

    const response = await api.post('/cards').set('Content-Type', 'application/json').send('{"module":');

    expect(response.status).toBe(400);
    expect(response.body.message).toEqual(expect.any(String));
  });
});

describe('API : liste des fiches', () => {
  async function backendWithCards() {
    const backend = aTestBackend();
    await backend.api.post('/cards').send({ ...VALID_CARD, module: 'src/back.ts', tags: ['back'] });
    await backend.api.post('/cards').send({ ...VALID_CARD, module: 'src/front.ts', tags: ['front'] });
    await backend.api.post('/cards').send({ ...VALID_CARD, module: 'src/none.ts', tags: [] });
    return backend;
  }
  const modules = (body: Array<{ module: string }>) => body.map((card) => card.module);

  it('GET /cards renvoie toutes les fiches', async () => {
    const { api } = await backendWithCards();

    const response = await api.get('/cards');

    expect(response.status).toBe(200);
    expect(modules(response.body)).toEqual(['src/back.ts', 'src/front.ts', 'src/none.ts']);
  });

  it('filtre par un tag', async () => {
    const { api } = await backendWithCards();

    expect(modules((await api.get('/cards?tags=back')).body)).toEqual(['src/back.ts']);
  });

  it('filtre par plusieurs tags (au moins un)', async () => {
    const { api } = await backendWithCards();

    expect(modules((await api.get('/cards?tags=back&tags=front')).body)).toEqual(['src/back.ts', 'src/front.ts']);
  });
});

describe('API : utilisateurs', () => {
  it('ne montre à chaque utilisateur que ses propres fiches', async () => {
    const { api } = aTestBackend();
    await api.post('/cards').set('Authorization', 'Bearer alice').send(VALID_CARD);

    const bobCards = await api.get('/cards').set('Authorization', 'Bearer bob');
    const aliceCards = await api.get('/cards').set('Authorization', 'Bearer alice');

    expect(bobCards.body).toEqual([]);
    expect(aliceCards.body).toHaveLength(1);
  });

  it('refuse un en-tête d’authentification mal formé (401)', async () => {
    const { api } = aTestBackend();

    const response = await api.get('/cards').set('Authorization', 'Basic xyz');

    expect(response.status).toBe(401);
    expect(response.body.message).toEqual(expect.any(String));
  });
});

describe('API : divers', () => {
  it('répond 404 avec un message pour une route inconnue', async () => {
    const { api } = aTestBackend();

    const response = await api.get('/unknown');

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ message: 'Route inconnue : GET /unknown' });
  });

  it('autorise les appels du front depuis une autre origine (CORS)', async () => {
    const { api } = aTestBackend();

    const response = await api.get('/metrics').set('Origin', 'http://localhost:5173');

    expect(response.headers['access-control-allow-origin']).toBe('*');
  });
});
