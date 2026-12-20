import type { Comparison, Conformity } from './model';

const CONFORMITY_LABELS: Record<Conformity, string> = {
  CONFORM: 'Conforme',
  MINOR_DEVIATION: 'Écart mineur',
  MAJOR_DEVIATION: 'Écart majeur',
};

const COMPARISON_SYMBOLS: Record<Comparison, string> = {
  AT_LEAST: '≥',
  AT_MOST: '≤',
};

export function conformityLabel(conformity: Conformity): string {
  return CONFORMITY_LABELS[conformity];
}

export function comparisonSymbol(comparison: Comparison): string {
  return COMPARISON_SYMBOLS[comparison];
}

export function formatDeviationRate(rate: number): string {
  const percent = Math.round(rate * 1000) / 10;
  return `${percent} %`;
}
