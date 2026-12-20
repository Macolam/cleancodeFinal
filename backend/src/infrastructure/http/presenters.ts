import type { StartedReviewSession } from '../../application/review/StartReviewSession.js';
import type { Evaluation, Metric, ReviewCard, ReviewOutcome } from '../../domain/index.js';

/** Conversion des objets du domaine vers les schémas JSON du contrat Swagger. */

export const toMetricJson = (metric: Metric) => ({
  code: metric.code,
  label: metric.label,
  unit: metric.unit,
  comparison: metric.comparison.name,
});

export const toCardJson = (card: ReviewCard) => {
  const { ownerId: _ownerId, ...cardFields } = card.toSnapshot();
  return cardFields;
};

export const toEvaluationJson = (evaluation: Evaluation) => ({
  measuredValue: evaluation.measuredValue.value,
  threshold: evaluation.threshold.value,
  comparison: evaluation.comparison.name,
  deviationRate: evaluation.deviation.rate,
  conformity: evaluation.conformity,
});

export const toReviewOutcomeJson = (outcome: ReviewOutcome) => ({
  card: toCardJson(outcome.card),
  evaluation: toEvaluationJson(outcome.evaluation),
  previousLevel: outcome.previousLevel.name,
  waived: outcome.waived,
});

export const toReviewSessionJson = (session: StartedReviewSession) => ({
  date: session.date.toString(),
  cards: session.cards.map(toCardJson),
});
