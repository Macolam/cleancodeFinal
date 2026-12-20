import type { ReviewDate } from '../shared/ReviewDate.js';

/** Fait métier passé, publié par un agrégat (ex. : pour de futures notifications). */
export interface DomainEvent {
  readonly date: ReviewDate;
}
