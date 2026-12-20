import { useState } from 'react';
import type { ReviewRequest } from '../application/ports/ReviewApi';
import { comparisonSymbol, conformityLabel, formatDeviationRate } from '../domain/evaluation';
import { levelLabel } from '../domain/level';
import type { Card, Evaluation, Metric, ReviewOutcome } from '../domain/model';
import { errorMessage } from './errorMessage';
import { LevelBadge } from './LevelBadge';

interface ReviewCardItemProps {
  card: Card;
  metric?: Metric;
  initialOutcome?: ReviewOutcome;
  onEvaluate: (cardId: string, measuredValue: number) => Promise<Evaluation>;
  onReview: (cardId: string, request: ReviewRequest) => Promise<ReviewOutcome>;
}

export function ReviewCardItem({ card, metric, initialOutcome, onEvaluate, onReview }: ReviewCardItemProps) {
  const [measure, setMeasure] = useState('');
  const [waived, setWaived] = useState(false);
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [outcome, setOutcome] = useState<ReviewOutcome | null>(initialOutcome ?? null);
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
    <li aria-label={`Revue de ${card.module}`} className="card">
      <div className="card-title">
        <strong>{card.module}</strong>
        <LevelBadge level={card.level} />
      </div>
      <span>
        {metric?.label ?? card.metric} (seuil {comparisonSymbol(metric?.comparison ?? 'AT_MOST')} {card.threshold} {metric?.unit})
      </span>
      {outcome ? <OutcomeSummary outcome={outcome} /> : (
        <div>
          <div className="review-actions">
          <label>
            <span>Mesure<span className="visually-hidden"> pour {card.module}</span></span>
            <input type="number" step="any" min="0" value={measure} onChange={(event) => setMeasure(event.target.value)} />
          </label>
          <label className="checkbox">
            <input type="checkbox" checked={waived} onChange={(event) => setWaived(event.target.checked)} />
            Dérogation (forcer la conformité)
          </label>
          <button type="button" disabled={!hasMeasure} onClick={compare}>Comparer</button>
          <button type="button" disabled={!hasMeasure} onClick={validate} className="primary">Valider la revue</button>
          </div>
          {evaluation ? <EvaluationSummary evaluation={evaluation} unit={metric?.unit} /> : null}
        </div>
      )}
      {error ? <p role="alert">{error}</p> : null}
    </li>
  );
}

function EvaluationSummary({ evaluation, unit }: { evaluation: Evaluation; unit?: string }) {
  return (
    <p aria-label="Résultat de la comparaison" className={`result ${evaluation.conformity}`}>
      Mesure {evaluation.measuredValue} {unit} {comparisonSymbol(evaluation.comparison)} seuil {evaluation.threshold} {unit} :{' '}
      <strong>{conformityLabel(evaluation.conformity)}</strong>
      {evaluation.conformity === 'CONFORM' ? null : <> (écart {formatDeviationRate(evaluation.deviationRate)})</>}
    </p>
  );
}

function OutcomeSummary({ outcome }: { outcome: ReviewOutcome }) {
  return (
    <p aria-label="Résultat de la revue" className={`result ${outcome.evaluation.conformity}`}>
      {conformityLabel(outcome.evaluation.conformity)}
      {outcome.waived ? ' (dérogation)' : ''} : {levelLabel(outcome.previousLevel)} → {levelLabel(outcome.card.level)}
    </p>
  );
}
