import { InvalidCardDraftError, parseTags, toCardDraft } from './cardDraft';
import { comparisonSymbol, conformityLabel, formatDeviationRate } from './evaluation';
import { levelLabel } from './level';

describe('levelLabel', () => {
  it('nomme les niveaux et l’état stabilisé', () => {
    expect(levelLabel('LEVEL_3')).toBe('Niveau 3');
    expect(levelLabel('STABILIZED')).toBe('Stabilisé');
  });
});

describe('evaluation display', () => {
  it.each([
    ['CONFORM', 'Conforme'],
    ['MINOR_DEVIATION', 'Écart mineur'],
    ['MAJOR_DEVIATION', 'Écart majeur'],
  ] as const)('libellé de %s', (conformity, label) => {
    expect(conformityLabel(conformity)).toBe(label);
  });

  it('donne le symbole de comparaison de chaque sens', () => {
    expect(comparisonSymbol('AT_LEAST')).toBe('≥');
    expect(comparisonSymbol('AT_MOST')).toBe('≤');
  });

  it.each([
    [0.2, '20 %'],
    [0.3, '30 %'],
    [0.1234, '12.3 %'],
    [0, '0 %'],
  ])('formate un écart de %s en %s', (rate, expected) => {
    expect(formatDeviationRate(rate)).toBe(expected);
  });
});

describe('parseTags', () => {
  it('découpe, nettoie et dédoublonne', () => {
    expect(parseTags(' back, domain ,, back')).toEqual(['back', 'domain']);
  });

  it('renvoie une liste vide pour un texte vide', () => {
    expect(parseTags('  ')).toEqual([]);
  });
});

describe('toCardDraft', () => {
  const valid = { module: ' src/a.ts ', metric: 'TEST_COVERAGE', threshold: '80', tags: 'back' } as const;

  it('construit un brouillon propre', () => {
    expect(toCardDraft(valid)).toEqual({
      module: 'src/a.ts',
      metric: 'TEST_COVERAGE',
      threshold: 80,
      tags: ['back'],
    });
  });

  it.each([
    ['module vide', { ...valid, module: ' ' }, 'module'],
    ['métrique absente', { ...valid, metric: '' as const }, 'métrique'],
    ['seuil nul', { ...valid, threshold: '0' }, 'seuil'],
    ['seuil négatif', { ...valid, threshold: '-5' }, 'seuil'],
    ['seuil vide', { ...valid, threshold: '' }, 'seuil'],
  ])('refuse un brouillon invalide : %s', (_name, input, word) => {
    expect(() => toCardDraft(input)).toThrow(InvalidCardDraftError);
    expect(() => toCardDraft(input)).toThrow(new RegExp(word, 'i'));
  });

  it('liste toutes les raisons à la fois', () => {
    try {
      toCardDraft({ module: '', metric: '', threshold: '' , tags: '' });
    } catch (error) {
      expect((error as InvalidCardDraftError).reasons).toHaveLength(3);
    }
  });
});
