import type { ReviewCard } from '../card/ReviewCard.js';
import { DomainError } from '../shared/DomainError.js';
import type { ReviewDate } from '../shared/ReviewDate.js';
import { ReviewSession } from './ReviewSession.js';

export class SessionAlreadyStartedError extends DomainError {
  constructor(date: ReviewDate) {
    super(`Une session de revue a déjà été réalisée le ${date.toString()}`);
  }
}

export class SessionOutOfOrderError extends DomainError {
  constructor(date: ReviewDate, latestDate: ReviewDate) {
    super(`Impossible de démarrer une session le ${date.toString()} : la dernière a eu lieu le ${latestDate.toString()}`);
  }
}

/** Service de domaine : décide quelles fiches proposer dans la session de revue d'un jour. */
export class ReviewSessionPlanner {
  /**
   * Propose les fiches dont le délai est écoulé, ainsi que les fiches de la session
   * précédente qui n'y ont pas été évaluées. Une fiche stabilisée n'est jamais proposée.
   * Une seule session est possible par jour, et jamais avant la dernière session réalisée.
   */
  plan(date: ReviewDate, cards: readonly ReviewCard[], latestSession: ReviewSession | null): ReviewSession {
    this.assertCanStartOn(date, latestSession);
    const proposedCards = cards.filter(
      (card) => card.isDueOn(date) || this.wasSkippedIn(latestSession, card),
    );
    return ReviewSession.start(
      date,
      proposedCards.map((card) => card.id),
    );
  }

  private assertCanStartOn(date: ReviewDate, latestSession: ReviewSession | null): void {
    if (latestSession === null) {
      return;
    }
    if (latestSession.date.equals(date)) {
      throw new SessionAlreadyStartedError(date);
    }
    if (date.isBefore(latestSession.date)) {
      throw new SessionOutOfOrderError(date, latestSession.date);
    }
  }

  private wasSkippedIn(session: ReviewSession | null, card: ReviewCard): boolean {
    return (
      session !== null &&
      session.includes(card.id) &&
      !card.wasReviewedOn(session.date) &&
      !card.level.isStabilized()
    );
  }
}
