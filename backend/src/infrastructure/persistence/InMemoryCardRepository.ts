import { randomUUID } from 'node:crypto';
import {
  CardId,
  ReviewCard,
  type CardRepository,
  type MetricRegistry,
  type ReviewCardSnapshot,
  type UserId,
} from '../../domain/index.js';

/** Adaptateur sortant : fiches conservées en mémoire sous forme d'instantanés. */
export class InMemoryCardRepository implements CardRepository {
  private readonly snapshotsById = new Map<string, ReviewCardSnapshot>();

  constructor(private readonly metrics: MetricRegistry) {}

  nextId(): CardId {
    return CardId.fromString(randomUUID());
  }

  async save(card: ReviewCard): Promise<void> {
    this.snapshotsById.set(card.id.toString(), card.toSnapshot());
  }

  async findById(id: CardId): Promise<ReviewCard | null> {
    const snapshot = this.snapshotsById.get(id.toString());
    return snapshot ? this.restore(snapshot) : null;
  }

  async findAllByOwner(ownerId: UserId): Promise<ReviewCard[]> {
    return [...this.snapshotsById.values()]
      .filter((snapshot) => snapshot.ownerId === ownerId.toString())
      .map((snapshot) => this.restore(snapshot));
  }

  private restore(snapshot: ReviewCardSnapshot): ReviewCard {
    return ReviewCard.restore(snapshot, this.metrics);
  }
}
