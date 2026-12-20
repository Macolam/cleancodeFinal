import { describe, expect, it } from 'vitest';
import { MetricRegistry, ReviewDate, ReviewSessionPlanner, UserId } from '../../domain/index.js';
import { InMemoryCardRepository } from '../persistence/InMemoryCardRepository.js';
import { seedCards } from './seedCards.js';

describe('seedCards', () => {
  it('crée des fiches de démonstration dont une partie est à revoir le jour même', async () => {
    const metrics = MetricRegistry.withDefaultMetrics();
    const cards = new InMemoryCardRepository(metrics);
    const owner = UserId.of('default-user');
    const today = ReviewDate.fromString('2026-03-10');

    await seedCards(cards, metrics, owner, today);

    const seeded = await cards.findAllByOwner(owner);
    const session = new ReviewSessionPlanner().plan(today, seeded, null);
    expect(seeded).toHaveLength(5);
    expect(seeded.map((card) => card.lastReviewDate?.toString() ?? null)).toEqual([
      null,
      '2026-03-08',
      '2026-03-09',
      '2026-03-05',
      '2026-02-18',
    ]);
    expect(session.cardIds).toHaveLength(3);
  });
});
