import { describe, expect, it } from 'vitest';
import { MeasuredValue } from '../evaluation/MeasuredValue.js';
import { ReviewDate } from '../shared/ReviewDate.js';
import { aReviewCard } from '../testing/reviewCardFixture.js';
import { CardStabilizedError } from './Level.js';

const REVIEW_DAY = ReviewDate.fromString('2026-03-10');
const measure = (value: number) => MeasuredValue.of(value);

describe('ReviewCard : revue (complexité cyclomatique ≤ 10)', () => {
  it('une fiche conforme passe au niveau supérieur', () => {
    const card = aReviewCard({ level: 'LEVEL_2' });

    const outcome = card.review(measure(9), REVIEW_DAY);

    expect(card.level.name).toBe('LEVEL_3');
    expect(outcome.previousLevel.name).toBe('LEVEL_2');
    expect(outcome.evaluation.conformity).toBe('CONFORM');
    expect(outcome.card).toBe(card);
    expect(outcome.waived).toBe(false);
  });

  it('une fiche avec un écart mineur recule d’un niveau', () => {
    const card = aReviewCard({ level: 'LEVEL_3' });

    card.review(measure(12), REVIEW_DAY);

    expect(card.level.name).toBe('LEVEL_2');
  });

  it('une fiche du niveau 1 avec un écart mineur reste au niveau 1', () => {
    const card = aReviewCard({ level: 'LEVEL_1' });

    card.review(measure(12), REVIEW_DAY);

    expect(card.level.name).toBe('LEVEL_1');
  });

  it('une fiche avec un écart majeur revient au niveau 1', () => {
    const card = aReviewCard({ level: 'LEVEL_5' });

    card.review(measure(13), REVIEW_DAY);

    expect(card.level.name).toBe('LEVEL_1');
  });

  it('une fiche du niveau 6 conforme est stabilisée', () => {
    const card = aReviewCard({ level: 'LEVEL_6' });

    card.review(measure(10), REVIEW_DAY);

    expect(card.level.name).toBe('STABILIZED');
  });

  it('enregistre la date de la revue', () => {
    const card = aReviewCard({ lastReviewDate: '2026-03-01' });

    card.review(measure(9), REVIEW_DAY);

    expect(card.lastReviewDate?.equals(REVIEW_DAY)).toBe(true);
  });

  it('refuse de revoir une fiche stabilisée', () => {
    const card = aReviewCard({ level: 'STABILIZED', lastReviewDate: '2026-03-01' });

    expect(() => card.review(measure(9), REVIEW_DAY)).toThrow(CardStabilizedError);
    expect(card.lastReviewDate?.toString()).toBe('2026-03-01');
  });
});
