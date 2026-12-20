import { DomainError } from '../shared/DomainError.js';

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export class InvalidCardIdError extends DomainError {
  constructor(value: string) {
    super(`Identifiant de fiche invalide : « ${value} »`);
  }
}

export class CardId {
  private constructor(private readonly value: string) {}

  static fromString(value: string): CardId {
    const normalized = value.toLowerCase();
    if (!UUID_PATTERN.test(normalized)) {
      throw new InvalidCardIdError(value);
    }
    return new CardId(normalized);
  }

  equals(other: CardId): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}
