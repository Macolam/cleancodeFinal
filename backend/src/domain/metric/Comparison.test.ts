import { describe, expect, it } from 'vitest';
import { AT_LEAST, AT_MOST } from './Comparison.js';

describe('Comparison', () => {
  describe('AT_LEAST (plus c’est haut, mieux c’est)', () => {
    it('est respectée si la mesure est supérieure ou égale au seuil', () => {
      expect(AT_LEAST.isSatisfiedBy(80, 80)).toBe(true);
      expect(AT_LEAST.isSatisfiedBy(95, 80)).toBe(true);
    });

    it('n’est pas respectée si la mesure est inférieure au seuil', () => {
      expect(AT_LEAST.isSatisfiedBy(79, 80)).toBe(false);
    });
  });

  describe('AT_MOST (plus c’est bas, mieux c’est)', () => {
    it('est respectée si la mesure est inférieure ou égale au seuil', () => {
      expect(AT_MOST.isSatisfiedBy(10, 10)).toBe(true);
      expect(AT_MOST.isSatisfiedBy(3, 10)).toBe(true);
    });

    it('n’est pas respectée si la mesure dépasse le seuil', () => {
      expect(AT_MOST.isSatisfiedBy(11, 10)).toBe(false);
    });
  });

  it('expose le nom attendu par le contrat d’API', () => {
    expect(AT_LEAST.name).toBe('AT_LEAST');
    expect(AT_MOST.name).toBe('AT_MOST');
  });
});
