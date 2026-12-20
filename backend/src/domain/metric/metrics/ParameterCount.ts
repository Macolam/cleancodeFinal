import { AT_MOST } from '../Comparison.js';
import type { Metric } from '../Metric.js';

export class ParameterCount implements Metric {
  readonly code = 'PARAMETER_COUNT';
  readonly label = 'Nombre maximal de paramètres d’une fonction';
  readonly unit = '';
  readonly comparison = AT_MOST;
}
