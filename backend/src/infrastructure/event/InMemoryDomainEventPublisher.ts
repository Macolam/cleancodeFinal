import type { DomainEventPublisher } from '../../application/port/DomainEventPublisher.js';
import type { DomainEvent } from '../../domain/index.js';

/** Adaptateur sortant : garde les événements publiés en mémoire, en attendant un vrai abonné. */
export class InMemoryDomainEventPublisher implements DomainEventPublisher {
  private readonly events: DomainEvent[] = [];

  async publish(events: readonly DomainEvent[]): Promise<void> {
    this.events.push(...events);
  }

  published(): readonly DomainEvent[] {
    return [...this.events];
  }
}
