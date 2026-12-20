import { describe, expect, it } from 'vitest';
import { InvalidReviewDateError, ReviewDate } from './ReviewDate.js';

describe('ReviewDate', () => {
  it('se crée à partir d’une date ISO sans heure', () => {
    expect(ReviewDate.fromString('2026-01-15').toString()).toBe('2026-01-15');
  });

  it.each(['abc', '2026-1-15', '2026-13-01', '2026-02-30', '2026-01-15T10:00:00Z', ''])(
    'refuse la valeur invalide « %s »',
    (value) => {
      expect(() => ReviewDate.fromString(value)).toThrow(InvalidReviewDateError);
    },
  );

  it('ajoute des jours en changeant de mois et d’année', () => {
    expect(ReviewDate.fromString('2026-01-30').addDays(3).toString()).toBe('2026-02-02');
    expect(ReviewDate.fromString('2026-12-30').addDays(13).toString()).toBe('2027-01-12');
  });

  it('compare deux dates', () => {
    const earlier = ReviewDate.fromString('2026-03-01');
    const later = ReviewDate.fromString('2026-03-02');

    expect(later.isOnOrAfter(earlier)).toBe(true);
    expect(earlier.isOnOrAfter(earlier)).toBe(true);
    expect(earlier.isOnOrAfter(later)).toBe(false);
    expect(earlier.isBefore(later)).toBe(true);
    expect(later.isBefore(earlier)).toBe(false);
  });

  it('est égale à une autre date de même valeur', () => {
    expect(ReviewDate.fromString('2026-03-01').equals(ReviewDate.fromString('2026-03-01'))).toBe(true);
    expect(ReviewDate.fromString('2026-03-01').equals(ReviewDate.fromString('2026-03-02'))).toBe(false);
  });
});
