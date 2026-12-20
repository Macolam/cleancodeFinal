import { AT_MOST } from '../Comparison.js';
import type { Metric } from '../Metric.js';

export class CyclomaticComplexity implements Metric {
  readonly code = 'CYCLOMATIC_COMPLEXITY';
  readonly label = 'Complexité cyclomatique maximale';
  readonly unit = '';
  readonly comparison = AT_MOST;
}
