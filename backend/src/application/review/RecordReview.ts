import {
  MeasuredValue,
  type CardRepository,
  type ReviewOutcome,
  type ReviewSessionRepository,
  type UserId,
} from '../../domain/index.js';
import type { OwnedCards } from '../card/OwnedCards.js';
import { NoReviewSessionError } from '../errors.js';
import type { DomainEventPublisher } from '../port/DomainEventPublisher.js';

export interface RecordReviewCommand {
  readonly measuredValue: number;
  readonly forceConformity?: boolean;
}

/**
 * Cas d'usage : enregistre la revue d'une fiche proposée dans la dernière session de l'utilisateur.
 * La revue est datée du jour de cette session, ce qui la marque comme évaluée dans la session.
 */
export class RecordReview {
  constructor(
    private readonly ownedCards: OwnedCards,
    private readonly cards: CardRepository,
    private readonly sessions: ReviewSessionRepository,
    private readonly events: DomainEventPublisher,
  ) {}

  async execute(ownerId: UserId, cardId: string, command: RecordReviewCommand): Promise<ReviewOutcome> {
    const card = await this.ownedCards.get(ownerId, cardId);
    const measuredValue = MeasuredValue.of(command.measuredValue);
    const session = await this.sessions.findLatest(ownerId);
    if (session === null) {
      throw new NoReviewSessionError();
    }
    session.assertIncludes(card.id);

    const outcome = card.review(measuredValue, session.date, { forceConformity: command.forceConformity });
    await this.cards.save(card);
    await this.events.publish(card.pullDomainEvents());
    return outcome;
  }
}
