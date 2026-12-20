import { describe, expect, it } from 'vitest';
import { InvalidCardIdError, MetricRegistry, UserId } from '../../domain/index.js';
import { aCardId, aReviewCard } from '../../domain/testing/reviewCardFixture.js';
import { InMemoryCardRepository } from '../../infrastructure/persistence/InMemoryCardRepository.js';
import { CardNotFoundError } from '../errors.js';
import { OwnedCards } from './OwnedCards.js';

const alice = UserId.of('alice');

async function setUp() {
  const cards = new InMemoryCardRepository(MetricRegistry.withDefaultMetrics());
  const aliceCard = aReviewCard({ ownerId: 'alice' });
  const bobCard = aReviewCard({ ownerId: 'bob' });
  await cards.save(aliceCard);
  await cards.save(bobCard);
  return { aliceCard, bobCard, ownedCards: new OwnedCards(cards) };
}

describe('OwnedCards', () => {
  it('retrouve une fiche de l’utilisateur', async () => {
    const { aliceCard, ownedCards } = await setUp();

    expect((await ownedCards.get(alice, aliceCard.id.toString())).id.equals(aliceCard.id)).toBe(true);
  });

  it('considère introuvable une fiche inexistante', async () => {
    const { ownedCards } = await setUp();

    await expect(ownedCards.get(alice, aCardId())).rejects.toThrow(CardNotFoundError);
  });

  it('considère introuvable la fiche d’un autre utilisateur', async () => {
    const { bobCard, ownedCards } = await setUp();

    await expect(ownedCards.get(alice, bobCard.id.toString())).rejects.toThrow(CardNotFoundError);
  });

  it('refuse un identifiant mal formé', async () => {
    const { ownedCards } = await setUp();

    await expect(ownedCards.get(alice, 'not-a-uuid')).rejects.toThrow(InvalidCardIdError);
  });
});
