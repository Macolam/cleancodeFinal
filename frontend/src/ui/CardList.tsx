import { levelLabel } from '../domain/level';
import type { Card, Metric } from '../domain/model';

interface CardListProps {
  cards: Card[];
  metrics: Metric[];
}

export function CardList({ cards, metrics }: CardListProps) {
  if (cards.length === 0) return <p>Aucune fiche.</p>;

  return (
    <ul aria-label="Fiches de revue">
      {cards.map((card) => (
        <CardRow key={card.id} card={card} metric={metrics.find((metric) => metric.code === card.metric)} />
      ))}
    </ul>
  );
}

function CardRow({ card, metric }: { card: Card; metric?: Metric }) {
  return (
    <li>
      <strong>{card.module}</strong> — {metric?.label ?? card.metric} : seuil {card.threshold} {metric?.unit}
      <br />
      <span>{levelLabel(card.level)}</span>
      {card.lastReviewDate ? <span> · dernière revue le {card.lastReviewDate}</span> : null}
      {card.tags && card.tags.length > 0 ? <span> · tags : {card.tags.join(', ')}</span> : null}
    </li>
  );
}
