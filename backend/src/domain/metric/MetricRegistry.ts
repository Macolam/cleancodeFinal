import { DomainError } from '../shared/DomainError.js';
import type { Metric, MetricCode } from './Metric.js';
import { CyclomaticComplexity } from './metrics/CyclomaticComplexity.js';
import { DuplicationRate } from './metrics/DuplicationRate.js';
import { FunctionLength } from './metrics/FunctionLength.js';
import { ParameterCount } from './metrics/ParameterCount.js';
import { TestCoverage } from './metrics/TestCoverage.js';

export class UnknownMetricError extends DomainError {
  constructor(code: MetricCode) {
    super(`Métrique inconnue : « ${code} »`);
  }
}

export class DuplicateMetricError extends DomainError {
  constructor(code: MetricCode) {
    super(`La métrique « ${code} » est déjà enregistrée`);
  }
}

/** Catalogue des métriques disponibles : point d'extension pour en ajouter de nouvelles. */
export class MetricRegistry {
  private readonly metricsByCode = new Map<MetricCode, Metric>();

  constructor(metrics: readonly Metric[]) {
    metrics.forEach((metric) => this.add(metric));
  }

  static withDefaultMetrics(): MetricRegistry {
    return new MetricRegistry([
      new TestCoverage(),
      new CyclomaticComplexity(),
      new FunctionLength(),
      new ParameterCount(),
      new DuplicationRate(),
    ]);
  }

  register(metric: Metric): MetricRegistry {
    return new MetricRegistry([...this.all(), metric]);
  }

  findByCode(code: MetricCode): Metric {
    const metric = this.metricsByCode.get(code);
    if (!metric) {
      throw new UnknownMetricError(code);
    }
    return metric;
  }

  all(): Metric[] {
    return [...this.metricsByCode.values()];
  }

  private add(metric: Metric): void {
    if (this.metricsByCode.has(metric.code)) {
      throw new DuplicateMetricError(metric.code);
    }
    this.metricsByCode.set(metric.code, metric);
  }
}
