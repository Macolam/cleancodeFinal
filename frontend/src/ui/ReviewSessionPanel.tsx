import { useState } from 'react';
import type { ReviewRequest } from '../application/ports/ReviewApi';
import type { Metric } from '../domain/model';
import { errorMessage } from './errorMessage';
import { ReviewCardItem } from './ReviewCardItem';
import { useUseCases } from './UseCasesContext';

interface ReviewSessionPanelProps {
  metrics: Metric[];
  onReviewed: () => void;
}

/** Date locale au format AAAA-MM-JJ, comme celles du contrat d'API. */
const today = () => new Date().toLocaleDateString('en-CA');

export function ReviewSessionPanel({ metrics, onReviewed }: ReviewSessionPanelProps) {
  const { startReviewSession, resumeReviewSession, evaluateMeasure, reviewCard } = useUseCases();
  const [progress, setProgress] = useState(() => resumeReviewSession.execute(today()));
  const [error, setError] = useState<string | null>(null);
  const session = progress?.session;

  async function start() {
    try {
      setProgress({ session: await startReviewSession.execute(), outcomes: {} });
      setError(null);
    } catch (caught) {
      setError(errorMessage(caught));
    }
  }

  async function review(cardId: string, request: ReviewRequest) {
    const outcome = await reviewCard.execute(cardId, request);
    onReviewed();
    return outcome;
  }

  return (
    <section aria-label="Session de revue" className="panel session">
      <div className="panel-header">
        <h2>Session de revue</h2>
        <button type="button" className="primary" onClick={start}>Démarrer la session du jour</button>
      </div>
      {error ? <p role="alert">{error}</p> : null}
      {session ? (
        <>
          <p className="muted">Session du {session.date} : {session.cards.length} fiche(s) à revoir.</p>
          <ul className="review-list">
            {session.cards.map((card) => (
              <ReviewCardItem
                key={card.id}
                card={card}
                metric={metrics.find((metric) => metric.code === card.metric)}
                initialOutcome={progress?.outcomes[card.id]}
                onEvaluate={(id, value) => evaluateMeasure.execute(id, value)}
                onReview={review}
              />
            ))}
          </ul>
        </>
      ) : (
        <p className="muted">Une seule session par jour : démarrez-la quand vous avez vos mesures.</p>
      )}
    </section>
  );
}
