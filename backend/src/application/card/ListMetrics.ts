import type { Metric, MetricRegistry } from '../../domain/index.js';

/** Cas d'usage : métriques disponibles pour créer une fiche, avec leur sens de comparaison. */
export class ListMetrics {
  constructor(private readonly metrics: MetricRegistry) {}

  execute(): Metric[] {
    return this.metrics.all();
  }
}
