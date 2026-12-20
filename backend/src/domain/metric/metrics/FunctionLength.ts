import { AT_MOST } from '../Comparison.js';
import type { Metric } from '../Metric.js';

export class FunctionLength implements Metric {
  readonly code = 'FUNCTION_LENGTH';
  readonly label = 'Longueur maximale d’une fonction';
  readonly unit = 'lignes';
  readonly comparison = AT_MOST;
}
