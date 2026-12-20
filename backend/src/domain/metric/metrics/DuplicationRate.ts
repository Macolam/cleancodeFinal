import { AT_MOST } from '../Comparison.js';
import type { Metric } from '../Metric.js';

export class DuplicationRate implements Metric {
  readonly code = 'DUPLICATION_RATE';
  readonly label = 'Taux de duplication';
  readonly unit = '%';
  readonly comparison = AT_MOST;
}
