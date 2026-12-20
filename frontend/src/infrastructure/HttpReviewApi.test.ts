import { ApiError } from '../application/ports/ReviewApi';
import { aCard, anEvaluation } from '../test/fixtures';
import { HttpReviewApi } from './HttpReviewApi';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

function anApiAnswering(response: Response) {
  const fetchFunction = vi.fn().mockResolvedValue(response);
  return { api: new HttpReviewApi('http://api', fetchFunction), fetchFunction };
}

describe('HttpReviewApi', () => {
  it('lit les métriques', async () => {
    const { api, fetchFunction } = anApiAnswering(jsonResponse([]));
    await api.listMetrics();
    expect(fetchFunction).toHaveBeenCalledWith('http://api/metrics', expect.objectContaining({ method: 'GET' }));
  });

  it('liste les fiches sans query quand il n’y a pas de tag', async () => {
    const { api, fetchFunction } = anApiAnswering(jsonResponse([aCard()]));
    expect(await api.listCards()).toEqual([aCard()]);
    expect(fetchFunction.mock.calls[0][0]).toBe('http://api/cards');
  });

  it('répète le paramètre tags pour chaque tag', async () => {
    const { api, fetchFunction } = anApiAnswering(jsonResponse([]));
    await api.listCards(['back', 'équipe A']);
    expect(fetchFunction.mock.calls[0][0]).toBe('http://api/cards?tags=back&tags=%C3%A9quipe+A');
  });

  it('crée une fiche en JSON', async () => {
    const { api, fetchFunction } = anApiAnswering(jsonResponse(aCard(), 201));
    await api.createCard({ module: 'src/a.ts', metric: 'TEST_COVERAGE', threshold: 80 });
    const [, init] = fetchFunction.mock.calls[0];
    expect(init).toMatchObject({ method: 'POST', headers: { 'Content-Type': 'application/json' } });
    expect(JSON.parse(init.body)).toEqual({ module: 'src/a.ts', metric: 'TEST_COVERAGE', threshold: 80 });
  });

  it('démarre une session sans corps quand aucune date n’est donnée', async () => {
    const { api, fetchFunction } = anApiAnswering(jsonResponse({ date: '2026-12-20', cards: [] }, 201));
    await api.startReviewSession();
    expect(fetchFunction.mock.calls[0][1].body).toBeUndefined();
  });

  it('démarre une session pour une date donnée', async () => {
    const { api, fetchFunction } = anApiAnswering(jsonResponse({ date: '2026-12-21', cards: [] }, 201));
    await api.startReviewSession('2026-12-21');
    expect(JSON.parse(fetchFunction.mock.calls[0][1].body)).toEqual({ date: '2026-12-21' });
  });

  it('évalue une mesure sur la bonne ressource', async () => {
    const { api, fetchFunction } = anApiAnswering(jsonResponse(anEvaluation()));
    await api.evaluateMeasure('abc', 13);
    expect(fetchFunction.mock.calls[0][0]).toBe('http://api/cards/abc/evaluation');
    expect(JSON.parse(fetchFunction.mock.calls[0][1].body)).toEqual({ measuredValue: 13 });
  });

  it('enregistre une revue avec PATCH', async () => {
    const { api, fetchFunction } = anApiAnswering(jsonResponse({}));
    await api.reviewCard('abc', { measuredValue: 5, forceConformity: true });
    const [url, init] = fetchFunction.mock.calls[0];
    expect(url).toBe('http://api/cards/abc/review');
    expect(init.method).toBe('PATCH');
    expect(JSON.parse(init.body)).toEqual({ measuredValue: 5, forceConformity: true });
  });

  it('transforme une erreur du back en ApiError avec son message', async () => {
    const { api } = anApiAnswering(jsonResponse({ message: 'Session déjà réalisée' }, 409));
    await expect(api.startReviewSession()).rejects.toMatchObject({ status: 409, message: 'Session déjà réalisée' });
  });

  it('garde le statut quand la réponse d’erreur n’est pas du JSON', async () => {
    const { api } = anApiAnswering(new Response('', { status: 404, statusText: 'Not Found' }));
    const error = await api.evaluateMeasure('abc', 1).catch((caught) => caught);
    expect(error).toBeInstanceOf(ApiError);
    expect(error).toMatchObject({ status: 404, message: 'Not Found' });
  });

  it('utilise un message générique quand la réponse n’a aucun texte', async () => {
    const { api } = anApiAnswering(new Response('', { status: 500 }));
    await expect(api.listMetrics()).rejects.toMatchObject({ message: 'Erreur 500' });
  });

  it('utilise le message de statut quand le JSON d’erreur n’a pas de message', async () => {
    const { api } = anApiAnswering(new Response('{}', { status: 400, statusText: 'Bad Request' }));
    await expect(api.listMetrics()).rejects.toMatchObject({ message: 'Bad Request' });
  });
});
