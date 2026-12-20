import type { CardId } from '../card/CardId.js';
import type { Level } from '../card/Level.js';
import type { Conformity } from '../evaluation/Conformity.js';
import type { ReviewDate } from '../shared/ReviewDate.js';
import type { DomainEvent } from './DomainEvent.js';

export class CardReviewed implements DomainEvent {
  constructor(
    readonly cardId: CardId,
    readonly date: ReviewDate,
    readonly previousLevel: Level,
    readonly newLevel: Level,
    readonly conformity: Conformity,
    readonly waived: boolean,
  ) {}
}
