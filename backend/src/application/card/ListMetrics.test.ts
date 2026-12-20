import { describe, expect, it } from 'vitest';
import { AT_LEAST, MetricRegistry } from '../../domain/index.js';
import { ListMetrics } from './ListMetrics.js';

describe('ListMetrics', () => {
  it('renvoie les métriques du registre, y compris celles ajoutées', () => {
    const metrics = MetricRegistry.withDefaultMetrics().register({
      code: 'MAINTAINABILITY_INDEX',
      label: 'Indice de maintenabilité',
      unit: '',
      comparison: AT_LEAST,
    });

    const codes = new ListMetrics(metrics).execute().map((metric) => metric.code);

    expect(codes).toEqual([
      'TEST_COVERAGE',
      'CYCLOMATIC_COMPLEXITY',
      'FUNCTION_LENGTH',
      'PARAMETER_COUNT',
      'DUPLICATION_RATE',
      'MAINTAINABILITY_INDEX',
    ]);
  });
});
