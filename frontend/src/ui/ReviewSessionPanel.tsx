import { useState } from 'react';
import type { ReviewSession } from '../domain/model';
import type { Metric } from '../domain/model';
import { errorMessage } from './errorMessage';
import { ReviewCardItem } from './ReviewCardItem';
import { useUseCases } from './UseCasesContext';

export function ReviewSessionPanel({ metrics }: { metrics: Metric[] }) {
  const { startReviewSession, evaluateMeasure, reviewCard } = useUseCases();
  const [session, setSession] = useState<ReviewSession | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function start() {
    try {
      setSession(await startReviewSession.execute());
      setError(null);
    } catch (caught) {
      setError(errorMessage(caught));
    }
  }

  return (
    <section aria-label="Session de revue">
      <h2>Session de revue</h2>
      <button type="button" onClick={start}>Démarrer la session du jour</button>
      {error ? <p role="alert">{error}</p> : null}
      {session ? (
        <>
          <p>Session du {session.date} : {session.cards.length} fiche(s) à revoir.</p>
          <ul>
            {session.cards.map((card) => (
              <ReviewCardItem
                key={card.id}
                card={card}
                metric={metrics.find((metric) => metric.code === card.metric)}
                onEvaluate={(id, value) => evaluateMeasure.execute(id, value)}
                onReview={(id, request) => reviewCard.execute(id, request)}
              />
            ))}
          </ul>
        </>
      ) : null}
    </section>
  );
}
