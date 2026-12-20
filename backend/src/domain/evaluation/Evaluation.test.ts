import { describe, expect, it } from 'vitest';
import { Threshold } from '../card/Threshold.js';
import { AT_LEAST, AT_MOST, type Comparison } from '../metric/Comparison.js';
import { Evaluation } from './Evaluation.js';
import { MeasuredValue } from './MeasuredValue.js';

const evaluate = (comparison: Comparison, threshold: number, measure: number) =>
  Evaluation.of(comparison, Threshold.of(threshold), MeasuredValue.of(measure));

describe('Evaluation', () => {
  describe('métrique AT_MOST (complexité ≤ 10)', () => {
    it('est conforme avec un écart nul quand le seuil est respecté', () => {
      const evaluation = evaluate(AT_MOST, 10, 8);

      expect(evaluation.conformity).toBe('CONFORM');
      expect(evaluation.deviation.rate).toBe(0);
      expect(evaluation.isConform()).toBe(true);
    });

    it('présente un écart mineur pour une mesure de 12 (20 %)', () => {
      const evaluation = evaluate(AT_MOST, 10, 12);

      expect(evaluation.conformity).toBe('MINOR_DEVIATION');
      expect(evaluation.deviation.rate).toBe(0.2);
      expect(evaluation.isConform()).toBe(false);
    });

    it('présente un écart majeur pour une mesure de 13 (30 %)', () => {
      expect(evaluate(AT_MOST, 10, 13).conformity).toBe('MAJOR_DEVIATION');
    });
  });

  describe('métrique AT_LEAST (couverture ≥ 80 %)', () => {
    it('est conforme quand la mesure atteint le seuil', () => {
      expect(evaluate(AT_LEAST, 80, 80).conformity).toBe('CONFORM');
    });

    it('présente un écart mineur pour 70 % (12,5 %)', () => {
      expect(evaluate(AT_LEAST, 80, 70).conformity).toBe('MINOR_DEVIATION');
    });

    it('présente un écart majeur pour 50 % (37,5 %)', () => {
      expect(evaluate(AT_LEAST, 80, 50).conformity).toBe('MAJOR_DEVIATION');
    });
  });

  it('conserve la mesure, le seuil et le sens de comparaison pour l’affichage', () => {
    const evaluation = evaluate(AT_MOST, 10, 12);

    expect(evaluation.measuredValue.value).toBe(12);
    expect(evaluation.threshold.value).toBe(10);
    expect(evaluation.comparison).toBe(AT_MOST);
  });
});
