import type { Threshold } from '../card/Threshold.js';
import type { Comparison } from '../metric/Comparison.js';
import type { Conformity } from './Conformity.js';
import { Deviation } from './Deviation.js';
import type { MeasuredValue } from './MeasuredValue.js';

/** Résultat de la comparaison d'une mesure au seuil, selon le sens propre à la métrique. */
export class Evaluation {
  private constructor(
    readonly measuredValue: MeasuredValue,
    readonly threshold: Threshold,
    readonly comparison: Comparison,
    readonly deviation: Deviation,
    readonly conformity: Conformity,
  ) {}

  static of(comparison: Comparison, threshold: Threshold, measuredValue: MeasuredValue): Evaluation {
    if (comparison.isSatisfiedBy(measuredValue.value, threshold.value)) {
      return new Evaluation(measuredValue, threshold, comparison, Deviation.none(), 'CONFORM');
    }
    const deviation = Deviation.between(measuredValue, threshold);
    const conformity = deviation.isMinor() ? 'MINOR_DEVIATION' : 'MAJOR_DEVIATION';
    return new Evaluation(measuredValue, threshold, comparison, deviation, conformity);
  }

  isConform(): boolean {
    return this.conformity === 'CONFORM';
  }
}
