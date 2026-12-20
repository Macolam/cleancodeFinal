import { describe, expect, it } from 'vitest';
import type { Conformity } from '../evaluation/Conformity.js';
import { CardStabilizedError, InvalidLevelError, Level, type LevelName } from './Level.js';

const level = (name: LevelName) => Level.fromName(name);

describe('Level', () => {
  it('commence au niveau 1', () => {
    expect(Level.initial().name).toBe('LEVEL_1');
  });

  it.each<[LevelName, number]>([
    ['LEVEL_1', 1],
    ['LEVEL_2', 2],
    ['LEVEL_3', 3],
    ['LEVEL_4', 5],
    ['LEVEL_5', 8],
    ['LEVEL_6', 13],
  ])('le %s impose un délai de %d jour(s) entre deux revues', (name, delay) => {
    expect(level(name).reviewDelayInDays()).toBe(delay);
  });

  it('refuse un nom de niveau inconnu', () => {
    expect(() => Level.fromName('LEVEL_7')).toThrow(InvalidLevelError);
  });

  it('est égal à un niveau de même nom', () => {
    expect(level('LEVEL_2').equals(level('LEVEL_2'))).toBe(true);
    expect(level('LEVEL_2').equals(level('LEVEL_3'))).toBe(false);
  });

  describe('après une revue conforme', () => {
    it.each<[LevelName, LevelName]>([
      ['LEVEL_1', 'LEVEL_2'],
      ['LEVEL_2', 'LEVEL_3'],
      ['LEVEL_5', 'LEVEL_6'],
    ])('passe du %s au %s', (from, to) => {
      expect(level(from).promote().name).toBe(to);
    });

    it('sort du système (STABILIZED) depuis le niveau 6', () => {
      expect(level('LEVEL_6').promote().isStabilized()).toBe(true);
    });
  });

  describe('après un écart mineur', () => {
    it('recule d’un niveau', () => {
      expect(level('LEVEL_3').demote().name).toBe('LEVEL_2');
    });

    it('reste au niveau 1', () => {
      expect(level('LEVEL_1').demote().name).toBe('LEVEL_1');
    });
  });

  describe('après un écart majeur', () => {
    it.each<LevelName>(['LEVEL_1', 'LEVEL_4', 'LEVEL_6'])('le %s revient au niveau 1', (from) => {
      expect(level(from).reset().name).toBe('LEVEL_1');
    });
  });

  describe('une fois stabilisé', () => {
    const stabilized = level('STABILIZED');

    it('n’est plus considéré comme un niveau actif', () => {
      expect(stabilized.isStabilized()).toBe(true);
      expect(level('LEVEL_6').isStabilized()).toBe(false);
    });

    it('n’a plus de délai de revue', () => {
      expect(() => stabilized.reviewDelayInDays()).toThrow(CardStabilizedError);
    });

    it('ne change plus de niveau', () => {
      expect(() => stabilized.promote()).toThrow(CardStabilizedError);
      expect(() => stabilized.demote()).toThrow(CardStabilizedError);
      expect(() => stabilized.reset()).toThrow(CardStabilizedError);
    });
  });

  describe('après une revue', () => {
    it.each<[LevelName, Conformity, LevelName]>([
      ['LEVEL_3', 'CONFORM', 'LEVEL_4'],
      ['LEVEL_6', 'CONFORM', 'STABILIZED'],
      ['LEVEL_3', 'MINOR_DEVIATION', 'LEVEL_2'],
      ['LEVEL_1', 'MINOR_DEVIATION', 'LEVEL_1'],
      ['LEVEL_5', 'MAJOR_DEVIATION', 'LEVEL_1'],
    ])('le %s avec le résultat %s mène au %s', (from, conformity, to) => {
      expect(level(from).afterReview(conformity).name).toBe(to);
    });
  });
});
