import type { CardRepository, ReviewCard, UserId } from '../../domain/index.js';

/** Cas d'usage : fiches de l'utilisateur courant ayant au moins un des tags demandés (toutes sans tag). */
export class ListCards {
  constructor(private readonly cards: CardRepository) {}

  async execute(ownerId: UserId, tags: readonly string[] = []): Promise<ReviewCard[]> {
    const ownedCards = await this.cards.findAllByOwner(ownerId);
    return ownedCards.filter((card) => card.tags.hasAnyOf(tags));
  }
}
