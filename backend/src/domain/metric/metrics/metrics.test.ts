import { describe, expect, it } from 'vitest';
import type { Metric } from '../Metric.js';
import { CyclomaticComplexity } from './CyclomaticComplexity.js';
import { DuplicationRate } from './DuplicationRate.js';
import { FunctionLength } from './FunctionLength.js';
import { ParameterCount } from './ParameterCount.js';
import { TestCoverage } from './TestCoverage.js';

describe('métriques disponibles', () => {
  it.each<[string, Metric, string, string, string]>([
    ['TEST_COVERAGE', new TestCoverage(), 'Couverture de test', '%', 'AT_LEAST'],
    ['CYCLOMATIC_COMPLEXITY', new CyclomaticComplexity(), 'Complexité cyclomatique maximale', '', 'AT_MOST'],
    ['FUNCTION_LENGTH', new FunctionLength(), 'Longueur maximale d’une fonction', 'lignes', 'AT_MOST'],
    ['PARAMETER_COUNT', new ParameterCount(), 'Nombre maximal de paramètres d’une fonction', '', 'AT_MOST'],
    ['DUPLICATION_RATE', new DuplicationRate(), 'Taux de duplication', '%', 'AT_MOST'],
  ])('%s : libellé, unité et sens de comparaison', (code, metric, label, unit, comparison) => {
    expect(metric.code).toBe(code);
    expect(metric.label).toBe(label);
    expect(metric.unit).toBe(unit);
    expect(metric.comparison.name).toBe(comparison);
  });
});
