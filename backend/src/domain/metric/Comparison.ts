export type ComparisonName = 'AT_LEAST' | 'AT_MOST';

/** Sens dans lequel une mesure doit respecter le seuil d'une métrique. */
export interface Comparison {
  readonly name: ComparisonName;
  isSatisfiedBy(measuredValue: number, threshold: number): boolean;
}

export const AT_LEAST: Comparison = {
  name: 'AT_LEAST',
  isSatisfiedBy: (measuredValue, threshold) => measuredValue >= threshold,
};

export const AT_MOST: Comparison = {
  name: 'AT_MOST',
  isSatisfiedBy: (measuredValue, threshold) => measuredValue <= threshold,
};
