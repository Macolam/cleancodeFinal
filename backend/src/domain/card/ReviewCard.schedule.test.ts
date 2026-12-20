import { describe, expect, it } from 'vitest';
import { ReviewDate } from '../shared/ReviewDate.js';
import { aReviewCard } from '../testing/reviewCardFixture.js';

const day = (value: string) => ReviewDate.fromString(value);

describe('ReviewCard : échéance de revue', () => {
  it('est à revoir dès sa création', () => {
    expect(aReviewCard({ lastReviewDate: null }).isDueOn(day('2026-03-01'))).toBe(true);
  });

  it('attend le délai de son niveau depuis la dernière revue', () => {
    const card = aReviewCard({ level: 'LEVEL_3', lastReviewDate: '2026-03-01' });

    expect(card.isDueOn(day('2026-03-03'))).toBe(false);
    expect(card.isDueOn(day('2026-03-04'))).toBe(true);
    expect(card.isDueOn(day('2026-03-10'))).toBe(true);
  });

  it('au niveau 1, est revue le lendemain', () => {
    const card = aReviewCard({ level: 'LEVEL_1', lastReviewDate: '2026-03-01' });

    expect(card.isDueOn(day('2026-03-01'))).toBe(false);
    expect(card.isDueOn(day('2026-03-02'))).toBe(true);
  });

  it('au niveau 6, attend 13 jours', () => {
    const card = aReviewCard({ level: 'LEVEL_6', lastReviewDate: '2026-03-01' });

    expect(card.isDueOn(day('2026-03-13'))).toBe(false);
    expect(card.isDueOn(day('2026-03-14'))).toBe(true);
  });

  it('n’est plus jamais proposée une fois stabilisée', () => {
    const card = aReviewCard({ level: 'STABILIZED', lastReviewDate: '2026-03-01' });

    expect(card.isDueOn(day('2027-03-01'))).toBe(false);
  });

  it('sait si elle a été revue à une date donnée', () => {
    const card = aReviewCard({ lastReviewDate: '2026-03-01' });

    expect(card.wasReviewedOn(day('2026-03-01'))).toBe(true);
    expect(card.wasReviewedOn(day('2026-03-02'))).toBe(false);
    expect(aReviewCard({ lastReviewDate: null }).wasReviewedOn(day('2026-03-01'))).toBe(false);
  });
});
