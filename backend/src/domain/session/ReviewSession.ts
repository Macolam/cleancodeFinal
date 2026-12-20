import { CardId } from '../card/CardId.js';
import { DomainError } from '../shared/DomainError.js';
import { ReviewDate } from '../shared/ReviewDate.js';

export class CardNotInSessionError extends DomainError {
  constructor(cardId: CardId, date: ReviewDate) {
    super(`La fiche ${cardId.toString()} n'a pas été proposée dans la session du ${date.toString()}`);
  }
}

export interface ReviewSessionSnapshot {
  readonly date: string;
  readonly cardIds: readonly string[];
}

/**
 * Racine d'agrégat : session de revue d'un jour donné (sa date est son identité).
 * Elle référence les fiches proposées par leur identifiant, sans les contenir.
 */
export class ReviewSession {
  private constructor(
    readonly date: ReviewDate,
    readonly cardIds: readonly CardId[],
  ) {}

  static start(date: ReviewDate, cardIds: readonly CardId[]): ReviewSession {
    const uniqueCardIds = cardIds.filter(
      (cardId, index) => cardIds.findIndex((other) => other.equals(cardId)) === index,
    );
    return new ReviewSession(date, uniqueCardIds);
  }

  static restore(snapshot: ReviewSessionSnapshot): ReviewSession {
    return ReviewSession.start(
      ReviewDate.fromString(snapshot.date),
      snapshot.cardIds.map((cardId) => CardId.fromString(cardId)),
    );
  }

  includes(cardId: CardId): boolean {
    return this.cardIds.some((proposedCardId) => proposedCardId.equals(cardId));
  }

  assertIncludes(cardId: CardId): void {
    if (!this.includes(cardId)) {
      throw new CardNotInSessionError(cardId, this.date);
    }
  }

  toSnapshot(): ReviewSessionSnapshot {
    return {
      date: this.date.toString(),
      cardIds: this.cardIds.map((cardId) => cardId.toString()),
    };
  }
}
