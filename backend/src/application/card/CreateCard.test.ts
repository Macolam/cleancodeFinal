import { describe, expect, it } from 'vitest';
import {
  InvalidModulePathError,
  InvalidThresholdError,
  MetricRegistry,
  UnknownMetricError,
  UserId,
} from '../../domain/index.js';
import { InMemoryCardRepository } from '../../infrastructure/persistence/InMemoryCardRepository.js';
import { CreateCard } from './CreateCard.js';

const alice = UserId.of('alice');

function setUp() {
  const metrics = MetricRegistry.withDefaultMetrics();
  const cards = new InMemoryCardRepository(metrics);
  return { cards, createCard: new CreateCard(cards, metrics) };
}

describe('CreateCard', () => {
  it('crée une fiche au niveau 1, jamais revue, appartenant à l’utilisateur courant', async () => {
    const { cards, createCard } = setUp();

    const card = await createCard.execute(alice, {
      module: 'src/order/OrderService.ts',
      metric: 'CYCLOMATIC_COMPLEXITY',
      threshold: 10,
      tags: ['back', 'domain'],
    });

    expect(card.toSnapshot()).toMatchObject({
      ownerId: 'alice',
      module: 'src/order/OrderService.ts',
      metric: 'CYCLOMATIC_COMPLEXITY',
      threshold: 10,
      tags: ['back', 'domain'],
      level: 'LEVEL_1',
      lastReviewDate: null,
    });
    expect(await cards.findById(card.id)).not.toBeNull();
  });

  it('accepte une fiche sans tag', async () => {
    const { createCard } = setUp();

    const card = await createCard.execute(alice, { module: 'src/order', metric: 'TEST_COVERAGE', threshold: 80 });

    expect(card.tags.toArray()).toEqual([]);
  });

  it.each([
    [{ module: ' ', metric: 'TEST_COVERAGE', threshold: 80 }, InvalidModulePathError],
    [{ module: 'src/order', metric: 'LINES_OF_CODE', threshold: 80 }, UnknownMetricError],
    [{ module: 'src/order', metric: 'TEST_COVERAGE', threshold: 0 }, InvalidThresholdError],
  ])('refuse une saisie invalide sans rien enregistrer (%o)', async (command, expectedError) => {
    const { cards, createCard } = setUp();

    await expect(createCard.execute(alice, command)).rejects.toThrow(expectedError);
    expect(await cards.findAllByOwner(alice)).toEqual([]);
  });
});
