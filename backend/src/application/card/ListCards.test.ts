import { describe, expect, it } from 'vitest';
import { MetricRegistry, UserId, type ReviewCard } from '../../domain/index.js';
import { aReviewCard } from '../../domain/testing/reviewCardFixture.js';
import { InMemoryCardRepository } from '../../infrastructure/persistence/InMemoryCardRepository.js';
import { ListCards } from './ListCards.js';

const alice = UserId.of('alice');
const ids = (cards: ReviewCard[]) => cards.map((card) => card.id.toString());

async function setUp(...existingCards: ReviewCard[]) {
  const cards = new InMemoryCardRepository(MetricRegistry.withDefaultMetrics());
  for (const card of existingCards) await cards.save(card);
  return new ListCards(cards);
}

describe('ListCards', () => {
  const back = aReviewCard({ ownerId: 'alice', tags: ['back'] });
  const front = aReviewCard({ ownerId: 'alice', tags: ['front'] });
  const untagged = aReviewCard({ ownerId: 'alice', tags: [] });
  const bobCard = aReviewCard({ ownerId: 'bob', tags: ['back'] });

  it('renvoie toutes les fiches de l’utilisateur sans filtre', async () => {
    const listCards = await setUp(back, front, untagged, bobCard);

    expect(ids(await listCards.execute(alice))).toEqual(ids([back, front, untagged]));
  });

  it('renvoie les fiches ayant au moins un des tags demandés', async () => {
    const listCards = await setUp(back, front, untagged, bobCard);

    expect(ids(await listCards.execute(alice, ['back']))).toEqual(ids([back]));
    expect(ids(await listCards.execute(alice, ['back', 'front']))).toEqual(ids([back, front]));
  });

  it('ne montre jamais les fiches d’un autre utilisateur', async () => {
    const listCards = await setUp(bobCard);

    expect(await listCards.execute(alice, ['back'])).toEqual([]);
  });
});
