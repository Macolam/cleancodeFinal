import { AT_LEAST } from '../Comparison.js';
import type { Metric } from '../Metric.js';

export class TestCoverage implements Metric {
  readonly code = 'TEST_COVERAGE';
  readonly label = 'Couverture de test';
  readonly unit = '%';
  readonly comparison = AT_LEAST;
}
