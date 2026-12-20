import { useState } from 'react';
import type { ReviewRequest } from '../application/ports/ReviewApi';
import { comparisonSymbol, conformityLabel, formatDeviationRate } from '../domain/evaluation';
import { levelLabel } from '../domain/level';
import type { Card, Evaluation, Metric, ReviewOutcome } from '../domain/model';
import { errorMessage } from './errorMessage';

interface ReviewCardItemProps {
  card: Card;
  metric?: Metric;
  onEvaluate: (cardId: string, measuredValue: number) => Promise<Evaluation>;
  onReview: (cardId: string, request: ReviewRequest) => Promise<ReviewOutcome>;
}

export function ReviewCardItem({ card, metric, onEvaluate, onReview }: ReviewCardItemProps) {
  const [measure, setMeasure] = useState('');
  const [waived, setWaived] = useState(false);
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [outcome, setOutcome] = useState<ReviewOutcome | null>(null);
  const [error, setError] = useState<string | null>(null);

  const hasMeasure = measure.trim() !== '' && Number(measure) >= 0;

  async function run(action: () => Promise<void>) {
    try {
      setError(null);
      await action();
    } catch (caught) {
      setError(errorMessage(caught));
    }
  }

  const compare = () => run(async () => setEvaluation(await onEvaluate(card.id, Number(measure))));
  const validate = () =>
    run(async () => setOutcome(await onReview(card.id, { measuredValue: Number(measure), forceConformity: waived })));

  return (
    <li aria-label={`Revue de ${card.module}`}>
      <strong>{card.module}</strong> — {metric?.label ?? card.metric} (seuil {comparisonSymbol(metric?.comparison ?? 'AT_MOST')}{' '}
      {card.threshold} {metric?.unit}) · {levelLabel(card.level)}
      {outcome ? <OutcomeSummary outcome={outcome} /> : (
        <div>
          <label>
            Mesure pour {card.module}
            <input type="number" step="any" min="0" value={measure} onChange={(event) => setMeasure(event.target.value)} />
          </label>
          <label>
            <input type="checkbox" checked={waived} onChange={(event) => setWaived(event.target.checked)} />
            Dérogation (forcer la conformité)
          </label>
          <button type="button" disabled={!hasMeasure} onClick={compare}>Comparer</button>
          <button type="button" disabled={!hasMeasure} onClick={validate}>Valider la revue</button>
          {evaluation ? <EvaluationSummary evaluation={evaluation} unit={metric?.unit} /> : null}
        </div>
      )}
      {error ? <p role="alert">{error}</p> : null}
    </li>
  );
}

function EvaluationSummary({ evaluation, unit }: { evaluation: Evaluation; unit?: string }) {
  return (
    <p aria-label="Résultat de la comparaison">
      Mesure {evaluation.measuredValue} {unit} {comparisonSymbol(evaluation.comparison)} seuil {evaluation.threshold} {unit} :{' '}
      <strong>{conformityLabel(evaluation.conformity)}</strong>
      {evaluation.conformity === 'CONFORM' ? null : <> (écart {formatDeviationRate(evaluation.deviationRate)})</>}
    </p>
  );
}

function OutcomeSummary({ outcome }: { outcome: ReviewOutcome }) {
  return (
    <p aria-label="Résultat de la revue">
      {conformityLabel(outcome.evaluation.conformity)}
      {outcome.waived ? ' (dérogation)' : ''} : {levelLabel(outcome.previousLevel)} → {levelLabel(outcome.card.level)}
    </p>
  );
}
