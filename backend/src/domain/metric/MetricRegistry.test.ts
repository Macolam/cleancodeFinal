import { describe, expect, it } from 'vitest';
import { AT_LEAST } from './Comparison.js';
import type { Metric } from './Metric.js';
import { DuplicateMetricError, MetricRegistry, UnknownMetricError } from './MetricRegistry.js';
import { CyclomaticComplexity } from './metrics/CyclomaticComplexity.js';

describe('MetricRegistry', () => {
  it('connaît par défaut les cinq métriques du sujet', () => {
    const codes = MetricRegistry.withDefaultMetrics().all().map((metric) => metric.code);

    expect(codes).toEqual([
      'TEST_COVERAGE',
      'CYCLOMATIC_COMPLEXITY',
      'FUNCTION_LENGTH',
      'PARAMETER_COUNT',
      'DUPLICATION_RATE',
    ]);
  });

  it('retrouve une métrique par son code', () => {
    const metric = MetricRegistry.withDefaultMetrics().findByCode('CYCLOMATIC_COMPLEXITY');

    expect(metric).toBeInstanceOf(CyclomaticComplexity);
  });

  it('refuse un code de métrique inconnu', () => {
    expect(() => MetricRegistry.withDefaultMetrics().findByCode('LINES_OF_CODE')).toThrow(UnknownMetricError);
  });

  it('refuse d’enregistrer deux fois le même code', () => {
    expect(() => new MetricRegistry([new CyclomaticComplexity(), new CyclomaticComplexity()])).toThrow(
      DuplicateMetricError,
    );
  });

  it('accepte une nouvelle métrique sans modifier le code existant', () => {
    const maintainabilityIndex: Metric = {
      code: 'MAINTAINABILITY_INDEX',
      label: 'Indice de maintenabilité',
      unit: '',
      comparison: AT_LEAST,
    };
    const registry = MetricRegistry.withDefaultMetrics().register(maintainabilityIndex);

    expect(registry.findByCode('MAINTAINABILITY_INDEX')).toBe(maintainabilityIndex);
    expect(registry.all()).toHaveLength(6);
  });
});
