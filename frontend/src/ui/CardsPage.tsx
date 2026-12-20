import { useCallback, useEffect, useState } from 'react';
import { parseTags, type CardDraftInput } from '../domain/cardDraft';
import type { Card, Metric } from '../domain/model';
import { CardList } from './CardList';
import { CreateCardForm } from './CreateCardForm';
import { errorMessage } from './errorMessage';
import { useUseCases } from './UseCasesContext';

interface CardsPageProps {
  metrics: Metric[];
  /** Change quand les fiches ont été modifiées ailleurs, pour recharger la liste. */
  refreshKey: number;
}

export function CardsPage({ metrics, refreshKey }: CardsPageProps) {
  const { listCards, createCard } = useUseCases();
  const [cards, setCards] = useState<Card[]>([]);
  const [tagFilter, setTagFilter] = useState('');
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setCards(await listCards.execute(parseTags(tagFilter)));
      setError(null);
    } catch (caught) {
      setError(errorMessage(caught));
    }
  }, [listCards, tagFilter]);

  useEffect(() => {
    void refresh();
  }, [refresh, refreshKey]);

  async function create(input: CardDraftInput) {
    await createCard.execute(input);
    await refresh();
  }

  return (
    <section aria-label="Fiches" className="panel">
      <h2>Fiches de revue</h2>
      <CreateCardForm metrics={metrics} onCreate={create} />
      <label className="filter">
        Filtrer par tags (séparés par des virgules)
        <input value={tagFilter} placeholder="back, domain" onChange={(event) => setTagFilter(event.target.value)} />
      </label>
      {error ? <p role="alert">{error}</p> : null}
      <CardList cards={cards} metrics={metrics} />
    </section>
  );
}
