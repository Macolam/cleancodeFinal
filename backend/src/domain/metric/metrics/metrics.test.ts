import { describe, expect, it } from 'vitest';
import type { Metric } from '../Metric.js';
import { CyclomaticComplexity } from './CyclomaticComplexity.js';
import { DuplicationRate } from './DuplicationRate.js';
import { FunctionLength } from './FunctionLength.js';
import { ParameterCount } from './ParameterCount.js';
import { TestCoverage } from './TestCoverage.js';

describe('métriques disponibles', () => {
  it.each<[Metric, string, string, string, string]>([
    [new TestCoverage(), 'TEST_COVERAGE', 'Couverture de test', '%', 'AT_LEAST'],
    [new CyclomaticComplexity(), 'CYCLOMATIC_COMPLEXITY', 'Complexité cyclomatique maximale', '', 'AT_MOST'],
    [new FunctionLength(), 'FUNCTION_LENGTH', 'Longueur maximale d’une fonction', 'lignes', 'AT_MOST'],
    [new ParameterCount(), 'PARAMETER_COUNT', 'Nombre maximal de paramètres d’une fonction', '', 'AT_MOST'],
    [new DuplicationRate(), 'DUPLICATION_RATE', 'Taux de duplication', '%', 'AT_MOST'],
  ])('%o', (metric, code, label, unit, comparison) => {
    expect(metric.code).toBe(code);
    expect(metric.label).toBe(label);
    expect(metric.unit).toBe(unit);
    expect(metric.comparison.name).toBe(comparison);
  });
});
