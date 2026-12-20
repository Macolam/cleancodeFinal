import { describe, expect, it } from 'vitest';
import { InvalidMeasureError, MetricRegistry, UserId } from '../../domain/index.js';
import { aReviewCard } from '../../domain/testing/reviewCardFixture.js';
import { InMemoryCardRepository } from '../../infrastructure/persistence/InMemoryCardRepository.js';
import { OwnedCards } from '../card/OwnedCards.js';
import { EvaluateMeasure } from './EvaluateMeasure.js';

const alice = UserId.of('alice');

async function setUp() {
  const cards = new InMemoryCardRepository(MetricRegistry.withDefaultMetrics());
  const card = aReviewCard({ ownerId: 'alice', level: 'LEVEL_3', lastReviewDate: '2026-03-01' });
  await cards.save(card);
  return { cards, card, evaluateMeasure: new EvaluateMeasure(new OwnedCards(cards)) };
}

describe('EvaluateMeasure', () => {
  it('compare la mesure au seuil de la fiche', async () => {
    const { card, evaluateMeasure } = await setUp();

    const evaluation = await evaluateMeasure.execute(alice, card.id.toString(), 12);

    expect(evaluation.conformity).toBe('MINOR_DEVIATION');
    expect(evaluation.deviation.rate).toBe(0.2);
  });

  it('ne modifie pas la fiche', async () => {
    const { cards, card, evaluateMeasure } = await setUp();

    await evaluateMeasure.execute(alice, card.id.toString(), 30);

    expect((await cards.findById(card.id))?.toSnapshot()).toEqual(card.toSnapshot());
  });

  it('refuse une mesure négative', async () => {
    const { card, evaluateMeasure } = await setUp();

    await expect(evaluateMeasure.execute(alice, card.id.toString(), -1)).rejects.toThrow(InvalidMeasureError);
  });
});
