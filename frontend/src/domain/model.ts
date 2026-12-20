export type MetricCode =
  | 'TEST_COVERAGE'
  | 'CYCLOMATIC_COMPLEXITY'
  | 'FUNCTION_LENGTH'
  | 'PARAMETER_COUNT'
  | 'DUPLICATION_RATE';

export type Comparison = 'AT_LEAST' | 'AT_MOST';

export type Level = 'LEVEL_1' | 'LEVEL_2' | 'LEVEL_3' | 'LEVEL_4' | 'LEVEL_5' | 'LEVEL_6' | 'STABILIZED';

export type Conformity = 'CONFORM' | 'MINOR_DEVIATION' | 'MAJOR_DEVIATION';

export interface Metric {
  code: MetricCode;
  label: string;
  unit: string;
  comparison: Comparison;
}

export interface CardDraft {
  module: string;
  metric: MetricCode;
  threshold: number;
  tags?: string[];
}

export interface Card extends CardDraft {
  id: string;
  level: Level;
  lastReviewDate?: string | null;
}

export interface ReviewSession {
  date: string;
  cards: Card[];
}

export interface Evaluation {
  measuredValue: number;
  threshold: number;
  comparison: Comparison;
  deviationRate: number;
  conformity: Conformity;
}

export interface ReviewOutcome {
  card: Card;
  evaluation: Evaluation;
  previousLevel: Level;
  waived: boolean;
}
