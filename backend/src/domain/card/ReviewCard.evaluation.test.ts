import { describe, expect, it } from 'vitest';
import { MeasuredValue } from '../evaluation/MeasuredValue.js';
import { aReviewCard } from '../testing/reviewCardFixture.js';

describe('ReviewCard : évaluation d’une mesure', () => {
  it('compare la mesure au seuil de la fiche selon le sens de sa métrique', () => {
    const card = aReviewCard({ metric: 'TEST_COVERAGE', threshold: 80 });

    const evaluation = card.evaluate(MeasuredValue.of(70));

    expect(evaluation.conformity).toBe('MINOR_DEVIATION');
    expect(evaluation.threshold.value).toBe(80);
    expect(evaluation.comparison.name).toBe('AT_LEAST');
  });

  it('ne modifie pas la fiche', () => {
    const card = aReviewCard({ level: 'LEVEL_4', lastReviewDate: '2026-03-01' });

    card.evaluate(MeasuredValue.of(50));

    expect(card.level.name).toBe('LEVEL_4');
    expect(card.lastReviewDate?.toString()).toBe('2026-03-01');
  });
});
