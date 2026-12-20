import { describe, expect, it } from 'vitest';
import { CardId, MetricRegistry, UserId } from '../../domain/index.js';
import { aReviewCard } from '../../domain/testing/reviewCardFixture.js';
import { InMemoryCardRepository } from './InMemoryCardRepository.js';

const metrics = MetricRegistry.withDefaultMetrics();

describe('InMemoryCardRepository', () => {
  it('fournit des identifiants de fiche distincts', () => {
    const repository = new InMemoryCardRepository(metrics);

    const first = repository.nextId();
    const second = repository.nextId();

    expect(first.equals(second)).toBe(false);
    expect(() => CardId.fromString(first.toString())).not.toThrow();
  });

  it('retrouve une fiche enregistrée par son identifiant', async () => {
    const repository = new InMemoryCardRepository(metrics);
    const card = aReviewCard({ level: 'LEVEL_2' });

    await repository.save(card);

    expect((await repository.findById(card.id))?.toSnapshot()).toEqual(card.toSnapshot());
  });

  it('renvoie null pour une fiche inconnue', async () => {
    const repository = new InMemoryCardRepository(metrics);

    expect(await repository.findById(repository.nextId())).toBeNull();
  });

  it('ne partage pas son état avec les fiches déjà renvoyées', async () => {
    const repository = new InMemoryCardRepository(metrics);
    const card = aReviewCard();
    await repository.save(card);

    const loaded = await repository.findById(card.id);
    await repository.save(aReviewCard({ id: card.id.toString(), level: 'LEVEL_4' }));

    expect(loaded?.level.name).toBe('LEVEL_1');
  });

  it('ne renvoie que les fiches du propriétaire demandé, dans l’ordre de création', async () => {
    const repository = new InMemoryCardRepository(metrics);
    const first = aReviewCard({ ownerId: 'alice' });
    const other = aReviewCard({ ownerId: 'bob' });
    const second = aReviewCard({ ownerId: 'alice' });
    for (const card of [first, other, second]) await repository.save(card);

    const cards = await repository.findAllByOwner(UserId.of('alice'));

    expect(cards.map((card) => card.id.toString())).toEqual([first.id.toString(), second.id.toString()]);
  });
});
