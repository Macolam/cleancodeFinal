import type { DomainEvent } from '../event/DomainEvent.js';

/** Base des racines d'agrégat : accumule les événements de domaine jusqu'à leur publication. */
export abstract class AggregateRoot {
  private domainEvents: DomainEvent[] = [];

  pullDomainEvents(): DomainEvent[] {
    const events = this.domainEvents;
    this.domainEvents = [];
    return events;
  }

  protected record(event: DomainEvent): void {
    this.domainEvents.push(event);
  }
}
