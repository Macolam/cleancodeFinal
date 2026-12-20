import type { CardId } from '../card/CardId.js';
import type { ReviewDate } from '../shared/ReviewDate.js';
import type { DomainEvent } from './DomainEvent.js';

/** La fiche, conforme au niveau 6, sort du système : son module est considéré stable. */
export class CardStabilized implements DomainEvent {
  constructor(
    readonly cardId: CardId,
    readonly date: ReviewDate,
  ) {}
}
