import { describe, expect, it } from 'vitest';
import { Threshold } from '../card/Threshold.js';
import { Deviation, MINOR_DEVIATION_TOLERANCE } from './Deviation.js';
import { MeasuredValue } from './MeasuredValue.js';

const deviationBetween = (measure: number, threshold: number) =>
  Deviation.between(MeasuredValue.of(measure), Threshold.of(threshold));

describe('Deviation', () => {
  it('tolère un écart mineur jusqu’à 20 %', () => {
    expect(MINOR_DEVIATION_TOLERANCE).toBe(0.2);
  });

  it.each([
    [12, 10, 0.2],
    [13, 10, 0.3],
    [70, 80, 0.125],
    [10, 10, 0],
  ])('écart entre la mesure %d et le seuil %d = %d', (measure, threshold, rate) => {
    expect(deviationBetween(measure, threshold).rate).toBe(rate);
  });

  it('arrondit le taux pour éviter les erreurs de calcul flottant', () => {
    expect(deviationBetween(3.6, 3).rate).toBe(0.2);
  });

  it('est mineur jusqu’à la tolérance incluse', () => {
    expect(deviationBetween(12, 10).isMinor()).toBe(true);
    expect(deviationBetween(3.6, 3).isMinor()).toBe(true);
  });

  it('est majeur au-delà de la tolérance', () => {
    expect(deviationBetween(13, 10).isMinor()).toBe(false);
  });

  it('peut être nul', () => {
    expect(Deviation.none().rate).toBe(0);
  });
});
