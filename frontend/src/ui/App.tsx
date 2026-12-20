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

  useEffect(() => {
    listMetrics.execute().then(setMetrics, (caught) => setError(errorMessage(caught)));
  }, [listMetrics]);

  return (
    <main>
      <h1>Revue de code espacée</h1>
      {error ? <p role="alert">{error}</p> : null}
      <CardsPage metrics={metrics} />
      <ReviewSessionPanel metrics={metrics} />
    </main>
  );
}
