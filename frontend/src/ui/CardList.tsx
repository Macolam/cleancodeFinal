import type { Card, Metric } from '../domain/model';
import { LevelBadge } from './LevelBadge';

interface CardListProps {
  cards: Card[];
  metrics: Metric[];
}

export function CardList({ cards, metrics }: CardListProps) {
  if (cards.length === 0) return <p className="muted">Aucune fiche.</p>;

  return (
    <ul aria-label="Fiches de revue" className="card-grid">
      {cards.map((card) => (
        <CardRow key={card.id} card={card} metric={metrics.find((metric) => metric.code === card.metric)} />
      ))}
    </ul>
  );
}

function CardRow({ card, metric }: { card: Card; metric?: Metric }) {
  return (
    <li className="card">
      <div className="card-title">
        <strong>{card.module}</strong>
        <LevelBadge level={card.level} />
      </div>
      <span>{metric?.label ?? card.metric} : seuil {card.threshold} {metric?.unit}</span>
      {card.lastReviewDate ? <span className="muted">dernière revue le {card.lastReviewDate}</span> : null}
      <span className="tags">
        {card.tags?.map((tag) => (
          <span key={tag} className="tag">{tag}</span>
        ))}
      </span>
    </li>
  );
}
