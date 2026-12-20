import type { ReviewApi } from '../application/ports/ReviewApi';
import type { SessionProgress, SessionStore } from '../application/ports/SessionStore';
import type { Card, Evaluation, Metric, ReviewOutcome } from '../domain/model';

export const COMPLEXITY_METRIC: Metric = {
  code: 'CYCLOMATIC_COMPLEXITY',
  label: 'Complexité cyclomatique maximale',
  unit: 'lignes',
  comparison: 'AT_MOST',
};

export const COVERAGE_METRIC: Metric = {
  code: 'TEST_COVERAGE',
  label: 'Couverture de test',
  unit: '%',
  comparison: 'AT_LEAST',
};

export function aCard(overrides: Partial<Card> = {}): Card {
  return {
    id: '11111111-1111-1111-1111-111111111111',
    module: 'src/order/OrderService.ts',
    metric: 'CYCLOMATIC_COMPLEXITY',
    threshold: 10,
    level: 'LEVEL_1',
    lastReviewDate: null,
    tags: ['back'],
    ...overrides,
  };
}

export function anEvaluation(overrides: Partial<Evaluation> = {}): Evaluation {
  return {
    measuredValue: 13,
    threshold: 10,
    comparison: 'AT_MOST',
    deviationRate: 0.3,
    conformity: 'MAJOR_DEVIATION',
    ...overrides,
  };
}

export function anOutcome(overrides: Partial<ReviewOutcome> = {}): ReviewOutcome {
  return {
    card: aCard({ level: 'LEVEL_2' }),
    evaluation: anEvaluation({ measuredValue: 8, deviationRate: 0, conformity: 'CONFORM' }),
    previousLevel: 'LEVEL_1',
    waived: false,
    ...overrides,
  };
}

/** Double de test du port ReviewApi : chaque méthode est un espion préconfiguré. */
export function aStubApi(overrides: Partial<ReviewApi> = {}): ReviewApi {
  return {
    listMetrics: vi.fn().mockResolvedValue([COMPLEXITY_METRIC, COVERAGE_METRIC]),
    listCards: vi.fn().mockResolvedValue([aCard()]),
    createCard: vi.fn().mockResolvedValue(aCard()),
    startReviewSession: vi.fn().mockResolvedValue({ date: '2026-12-20', cards: [aCard()] }),
    evaluateMeasure: vi.fn().mockResolvedValue(anEvaluation()),
    reviewCard: vi.fn().mockResolvedValue(anOutcome()),
    ...overrides,
  };
}

export function aSessionStore(initial: SessionProgress | null = null): SessionStore {
  let progress = initial;
  return {
    load: () => progress,
    save: (saved) => {
      progress = saved;
    },
  };
}
