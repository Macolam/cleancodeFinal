import { DomainError } from './DomainError.js';

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const MILLISECONDS_PER_DAY = 86_400_000;

export class InvalidReviewDateError extends DomainError {
  constructor(value: string) {
    super(`Date invalide : « ${value} » (format attendu : AAAA-MM-JJ)`);
  }
}

/** Jour calendaire sans heure ni fuseau, au format AAAA-MM-JJ. */
export class ReviewDate {
  private constructor(private readonly daysSinceEpoch: number) {}

  static fromString(value: string): ReviewDate {
    const match = ISO_DATE_PATTERN.exec(value);
    if (!match) {
      throw new InvalidReviewDateError(value);
    }
    const [year, month, day] = match.slice(1).map(Number);
    const timestamp = Date.UTC(year, month - 1, day);
    if (new Date(timestamp).toISOString().slice(0, 10) !== value) {
      throw new InvalidReviewDateError(value);
    }
    return new ReviewDate(timestamp / MILLISECONDS_PER_DAY);
  }

  addDays(days: number): ReviewDate {
    return new ReviewDate(this.daysSinceEpoch + days);
  }

  isOnOrAfter(other: ReviewDate): boolean {
    return this.daysSinceEpoch >= other.daysSinceEpoch;
  }

  isBefore(other: ReviewDate): boolean {
    return this.daysSinceEpoch < other.daysSinceEpoch;
  }

  equals(other: ReviewDate): boolean {
    return this.daysSinceEpoch === other.daysSinceEpoch;
  }

  toString(): string {
    return new Date(this.daysSinceEpoch * MILLISECONDS_PER_DAY).toISOString().slice(0, 10);
  }
}
