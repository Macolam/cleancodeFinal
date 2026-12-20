import { describe, expect, it } from 'vitest';
import { VALID_CARD, aTestBackend } from './testing/testBackend.js';

const UNKNOWN_ID = '3f1c2a4e-8b7d-4c1a-9e2f-5d6b7a8c9d0e';

async function backendWithOneCard() {
  const backend = aTestBackend();
  const { body: card } = await backend.api.post('/cards').send(VALID_CARD);
  return { ...backend, cardId: card.id as string };
}

describe('API : session de revue', () => {
  it('POST /review-sessions démarre la session du jour avec les fiches à revoir (201)', async () => {
    const { api, cardId } = await backendWithOneCard();

    const response = await api.post('/review-sessions');

    expect(response.status).toBe(201);
    expect(response.body.date).toBe('2026-03-10');
    expect(response.body.cards.map((card: { id: string }) => card.id)).toEqual([cardId]);
  });

  it('démarre la session à la date demandée', async () => {
    const { api } = await backendWithOneCard();

    const response = await api.post('/review-sessions').send({ date: '2026-03-15' });

    expect(response.status).toBe(201);
    expect(response.body.date).toBe('2026-03-15');
  });

  it('refuse une deuxième session le même jour (409)', async () => {
    const { api } = await backendWithOneCard();
    await api.post('/review-sessions');

    const response = await api.post('/review-sessions').send({});

    expect(response.status).toBe(409);
    expect(response.body.message).toContain('2026-03-10');
  });

  it('refuse une session antérieure à la dernière (409)', async () => {
    const { api } = await backendWithOneCard();
    await api.post('/review-sessions');

    expect((await api.post('/review-sessions').send({ date: '2026-03-01' })).status).toBe(409);
  });

  it.each([{ date: '10/03/2026' }, { date: 20260310 }])('refuse une date invalide %o (400)', async (body) => {
    const { api } = await backendWithOneCard();

    expect((await api.post('/review-sessions').send(body)).status).toBe(400);
  });
});

describe('API : évaluation d’une mesure', () => {
  it('POST /cards/{id}/evaluation renvoie la comparaison sans modifier la fiche', async () => {
    const { api, cardId } = await backendWithOneCard();

    const response = await api.post(`/cards/${cardId}/evaluation`).send({ measuredValue: 12 });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      measuredValue: 12,
      threshold: 10,
      comparison: 'AT_MOST',
      deviationRate: 0.2,
      conformity: 'MINOR_DEVIATION',
    });
    expect((await api.get('/cards')).body[0].level).toBe('LEVEL_1');
  });

  it.each([{ measuredValue: -1 }, { measuredValue: '12' }, {}])('refuse une mesure invalide %o (400)', async (body) => {
    const { api, cardId } = await backendWithOneCard();

    expect((await api.post(`/cards/${cardId}/evaluation`).send(body)).status).toBe(400);
  });

  it.each([UNKNOWN_ID, 'not-a-uuid'])('répond 404 pour la fiche %s', async (cardId) => {
    const { api } = await backendWithOneCard();

    const response = await api.post(`/cards/${cardId}/evaluation`).send({ measuredValue: 12 });

    expect(response.status).toBe(404);
    expect(response.body.message).toEqual(expect.any(String));
  });

  it('répond 404 pour la fiche d’un autre utilisateur', async () => {
    const { api, cardId } = await backendWithOneCard();

    const response = await api
      .post(`/cards/${cardId}/evaluation`)
      .set('Authorization', 'Bearer bob')
      .send({ measuredValue: 12 });

    expect(response.status).toBe(404);
  });
});

describe('API : revue d’une fiche', () => {
  it('PATCH /cards/{id}/review enregistre la revue et renvoie le résultat', async () => {
    const { api, cardId } = await backendWithOneCard();
    await api.post('/review-sessions');

    const response = await api.patch(`/cards/${cardId}/review`).send({ measuredValue: 8 });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      card: { ...VALID_CARD, id: cardId, level: 'LEVEL_2', lastReviewDate: '2026-03-10' },
      evaluation: { measuredValue: 8, threshold: 10, comparison: 'AT_MOST', deviationRate: 0, conformity: 'CONFORM' },
      previousLevel: 'LEVEL_1',
      waived: false,
    });
  });

  it('applique une dérogation', async () => {
    const { api, cardId } = await backendWithOneCard();
    await api.post('/review-sessions');

    const response = await api.patch(`/cards/${cardId}/review`).send({ measuredValue: 30, forceConformity: true });

    expect(response.body.waived).toBe(true);
    expect(response.body.card.level).toBe('LEVEL_2');
    expect(response.body.evaluation.conformity).toBe('MAJOR_DEVIATION');
  });

  it('refuse une revue avant le démarrage d’une session (400)', async () => {
    const { api, cardId } = await backendWithOneCard();

    const response = await api.patch(`/cards/${cardId}/review`).send({ measuredValue: 8 });

    expect(response.status).toBe(400);
    expect(response.body.message).toEqual(expect.any(String));
  });

  it('refuse une fiche non proposée dans la session (400)', async () => {
    const { api } = aTestBackend();
    await api.post('/review-sessions');
    const { body: lateCard } = await api.post('/cards').send(VALID_CARD);

    const response = await api.patch(`/cards/${lateCard.id}/review`).send({ measuredValue: 8 });

    expect(response.status).toBe(400);
  });

  it.each([{ measuredValue: -1 }, { measuredValue: 8, forceConformity: 'yes' }])(
    'refuse une requête invalide %o (400)',
    async (body) => {
      const { api, cardId } = await backendWithOneCard();
      await api.post('/review-sessions');

      expect((await api.patch(`/cards/${cardId}/review`).send(body)).status).toBe(400);
    },
  );

  it('répond 404 pour une fiche inconnue', async () => {
    const { api } = await backendWithOneCard();
    await api.post('/review-sessions');

    expect((await api.patch(`/cards/${UNKNOWN_ID}/review`).send({ measuredValue: 8 })).status).toBe(404);
  });
});
