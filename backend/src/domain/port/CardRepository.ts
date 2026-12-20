import type { CardId } from '../card/CardId.js';
import type { ReviewCard } from '../card/ReviewCard.js';
import type { UserId } from '../shared/UserId.js';

/** Port secondaire : collection persistante des fiches de revue (agrégat ReviewCard). */
export interface CardRepository {
  /** Fournit l'identité d'une nouvelle fiche. */
  nextId(): CardId;
  save(card: ReviewCard): Promise<void>;
  findById(id: CardId): Promise<ReviewCard | null>;
  /** Fiches d'un seul propriétaire : chaque utilisateur ne voit que les siennes. */
  findAllByOwner(ownerId: UserId): Promise<ReviewCard[]>;
}
