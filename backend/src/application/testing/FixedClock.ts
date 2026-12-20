import { ReviewDate, type ClockPort } from '../../domain/index.js';

/** Horloge de test : renvoie toujours la date choisie, modifiable pour simuler le passage des jours. */
export class FixedClock implements ClockPort {
  private current: ReviewDate;

  constructor(date: string) {
    this.current = ReviewDate.fromString(date);
  }

  setToday(date: string): void {
    this.current = ReviewDate.fromString(date);
  }

  today(): ReviewDate {
    return this.current;
  }
}
