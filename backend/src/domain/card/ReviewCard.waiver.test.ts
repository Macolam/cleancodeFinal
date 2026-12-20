import { describe, expect, it } from 'vitest';
import { MeasuredValue } from '../evaluation/MeasuredValue.js';
import { ReviewDate } from '../shared/ReviewDate.js';
import { aReviewCard } from '../testing/reviewCardFixture.js';

const REVIEW_DAY = ReviewDate.fromString('2026-03-10');
const FORCE_CONFORMITY = { forceConformity: true };

describe('ReviewCard : dérogation (conformité forcée)', () => {
  it('fait passer au niveau supérieur malgré un écart majeur', () => {
    const card = aReviewCard({ level: 'LEVEL_3' });

    const outcome = card.review(MeasuredValue.of(30), REVIEW_DAY, FORCE_CONFORMITY);

    expect(card.level.name).toBe('LEVEL_4');
    expect(outcome.waived).toBe(true);
  });

  it('conserve l’évaluation réelle de la mesure', () => {
    const card = aReviewCard({ level: 'LEVEL_3' });

    const outcome = card.review(MeasuredValue.of(30), REVIEW_DAY, FORCE_CONFORMITY);

    expect(outcome.evaluation.conformity).toBe('MAJOR_DEVIATION');
    expect(outcome.evaluation.deviation.rate).toBe(2);
  });

  it('peut stabiliser une fiche du niveau 6', () => {
    const card = aReviewCard({ level: 'LEVEL_6' });

    card.review(MeasuredValue.of(12), REVIEW_DAY, FORCE_CONFORMITY);

    expect(card.level.name).toBe('STABILIZED');
  });

  it('n’est pas une dérogation si la mesure est déjà conforme', () => {
    const card = aReviewCard({ level: 'LEVEL_3' });

    const outcome = card.review(MeasuredValue.of(5), REVIEW_DAY, FORCE_CONFORMITY);

    expect(outcome.waived).toBe(false);
    expect(card.level.name).toBe('LEVEL_4');
  });

  it('ne s’applique pas sans demande explicite', () => {
    const card = aReviewCard({ level: 'LEVEL_3' });

    const outcome = card.review(MeasuredValue.of(30), REVIEW_DAY, { forceConformity: false });

    expect(outcome.waived).toBe(false);
    expect(card.level.name).toBe('LEVEL_1');
  });
});
