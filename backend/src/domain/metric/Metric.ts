import type { Comparison } from './Comparison.js';

/** Code d'une métrique ; le registre des métriques fait foi pour les codes connus. */
export type MetricCode = string;

/**
 * Métrique de qualité mesurable sur un module.
 * Ajouter une métrique = créer une classe qui implémente cette interface et l'enregistrer.
 */
export interface Metric {
  readonly code: MetricCode;
  readonly label: string;
  readonly unit: string;
  readonly comparison: Comparison;
}
