import { InvalidCardDraftError } from '../domain/cardDraft';
import { aCard, aSessionStore, aStubApi, anEvaluation, anOutcome, COMPLEXITY_METRIC } from '../test/fixtures';
import { createUseCases } from './useCases';

describe('use cases', () => {
  it('liste les métriques', async () => {
    const api = aStubApi();
    expect(await createUseCases(api, aSessionStore()).listMetrics.execute()).toContain(COMPLEXITY_METRIC);
  });

  it('liste les fiches sans filtre par défaut', async () => {
    const api = aStubApi();
    await createUseCases(api, aSessionStore()).listCards.execute();
    expect(api.listCards).toHaveBeenCalledWith([]);
  });

  it('transmet les tags de filtre', async () => {
    const api = aStubApi();
    await createUseCases(api, aSessionStore()).listCards.execute(['back']);
    expect(api.listCards).toHaveBeenCalledWith(['back']);
  });

  it('crée une fiche à partir d’une saisie valide', async () => {
    const api = aStubApi();
    await createUseCases(api, aSessionStore()).createCard.execute({
      module: 'src/a.ts',
      metric: 'TEST_COVERAGE',
      threshold: '80',
      tags: 'back, domain',
    });
    expect(api.createCard).toHaveBeenCalledWith({
      module: 'src/a.ts',
      metric: 'TEST_COVERAGE',
      threshold: 80,
      tags: ['back', 'domain'],
    });
  });

  it('n’appelle pas le back quand la saisie est invalide', async () => {
    const api = aStubApi();
    const create = createUseCases(api, aSessionStore()).createCard.execute({ module: '', metric: '', threshold: '0', tags: '' });
    await expect(create).rejects.toBeInstanceOf(InvalidCardDraftError);
    expect(api.createCard).not.toHaveBeenCalled();
  });

  it('démarre une session pour une date donnée', async () => {
    const api = aStubApi();
    await createUseCases(api, aSessionStore()).startReviewSession.execute('2026-12-21');
    expect(api.startReviewSession).toHaveBeenCalledWith('2026-12-21');
  });

  it('évalue une mesure', async () => {
    const api = aStubApi({ evaluateMeasure: vi.fn().mockResolvedValue(anEvaluation()) });
    const evaluation = await createUseCases(api, aSessionStore()).evaluateMeasure.execute(aCard().id, 13);
    expect(evaluation.conformity).toBe('MAJOR_DEVIATION');
    expect(api.evaluateMeasure).toHaveBeenCalledWith(aCard().id, 13);
  });

  it('enregistre une revue avec dérogation', async () => {
    const api = aStubApi({ reviewCard: vi.fn().mockResolvedValue(anOutcome({ waived: true })) });
    const outcome = await createUseCases(api, aSessionStore()).reviewCard.execute(aCard().id, { measuredValue: 99, forceConformity: true });
    expect(outcome.waived).toBe(true);
    expect(api.reviewCard).toHaveBeenCalledWith(aCard().id, { measuredValue: 99, forceConformity: true });
  });
});
