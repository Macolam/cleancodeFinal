import { describe, expect, it } from 'vitest';
import { InvalidThresholdError, Threshold } from './Threshold.js';

describe('Threshold', () => {
  it.each([10, 0.5, 80])('accepte le seuil strictement positif %d', (value) => {
    expect(Threshold.of(value).value).toBe(value);
  });

  it.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY])('refuse le seuil %d', (value) => {
    expect(() => Threshold.of(value)).toThrow(InvalidThresholdError);
  });
});
