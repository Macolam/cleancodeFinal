import { useEffect, useState } from 'react';
import type { Metric } from '../domain/model';
import { CardsPage } from './CardsPage';
import { errorMessage } from './errorMessage';
import { ReviewSessionPanel } from './ReviewSessionPanel';
import { useUseCases } from './UseCasesContext';

export function App() {
  const { listMetrics } = useUseCases();
  const [metrics, setMetrics] = useState<Metric[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [reviewCount, setReviewCount] = useState(0);

  useEffect(() => {
    listMetrics.execute().then(setMetrics, (caught) => setError(errorMessage(caught)));
  }, [listMetrics]);

  return (
    <>
      <header className="topbar">
        <h1>Revue de code espacée</h1>
        <p>Un module propre est revu moins souvent, un module qui se dégrade de plus près.</p>
      </header>
      <main>
        {error ? <p role="alert">{error}</p> : null}
        <ReviewSessionPanel metrics={metrics} onReviewed={() => setReviewCount((count) => count + 1)} />
        <CardsPage metrics={metrics} refreshKey={reviewCount} />
      </main>
    </>
  );
}
