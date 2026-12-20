import { CardId, type CardRepository, type ReviewCard, type UserId } from '../../domain/index.js';
import { CardNotFoundError } from '../errors.js';

/**
 * Retrouve une fiche de l'utilisateur courant. La fiche d'un autre utilisateur est traitée
 * comme introuvable, pour ne pas révéler son existence.
 */
export class OwnedCards {
  constructor(private readonly cards: CardRepository) {}

  async get(ownerId: UserId, cardId: string): Promise<ReviewCard> {
    const card = await this.cards.findById(CardId.fromString(cardId));
    if (card === null || !card.isOwnedBy(ownerId)) {
      throw new CardNotFoundError(cardId);
    }
    return card;
  }
}
