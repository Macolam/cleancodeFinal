import { describe, expect, it } from 'vitest';
import { InvalidMeasureError, MeasuredValue } from './MeasuredValue.js';

describe('MeasuredValue', () => {
  it.each([0, 12, 87.5])('accepte la mesure %d', (value) => {
    expect(MeasuredValue.of(value).value).toBe(value);
  });

  it.each([-1, Number.NaN, Number.POSITIVE_INFINITY])('refuse la mesure %d', (value) => {
    expect(() => MeasuredValue.of(value)).toThrow(InvalidMeasureError);
  });
});
