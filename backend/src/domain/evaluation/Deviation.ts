import type { Threshold } from '../card/Threshold.js';
import type { MeasuredValue } from './MeasuredValue.js';

/** Un écart inférieur ou égal à cette tolérance (20 %) est mineur ; au-delà, il est majeur. */
export const MINOR_DEVIATION_TOLERANCE = 0.2;

const RATE_DECIMALS = 1e9;

/** Écart relatif entre une mesure et un seuil : |mesure − seuil| / seuil. */
export class Deviation {
  private constructor(readonly rate: number) {}

  static none(): Deviation {
    return new Deviation(0);
  }

  static between(measuredValue: MeasuredValue, threshold: Threshold): Deviation {
    const rate = Math.abs(measuredValue.value - threshold.value) / threshold.value;
    return new Deviation(Math.round(rate * RATE_DECIMALS) / RATE_DECIMALS);
  }

  isMinor(): boolean {
    return this.rate <= MINOR_DEVIATION_TOLERANCE;
  }
}
