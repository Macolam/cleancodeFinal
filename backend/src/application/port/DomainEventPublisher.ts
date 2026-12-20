import type { DomainEvent } from '../../domain/index.js';

/** Port secondaire : diffuse les événements du domaine (point d'accroche des futures notifications). */
export interface DomainEventPublisher {
  publish(events: readonly DomainEvent[]): Promise<void>;
}
