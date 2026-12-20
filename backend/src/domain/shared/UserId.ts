import { DomainError } from './DomainError.js';

export class InvalidUserIdError extends DomainError {
  constructor() {
    super("L'identifiant d'utilisateur ne peut pas être vide");
  }
}

/** Identité du propriétaire d'une fiche ; l'authentification qui la fournit reste hors du domaine. */
export class UserId {
  private constructor(private readonly value: string) {}

  static of(value: string): UserId {
    const trimmedValue = value.trim();
    if (trimmedValue === '') {
      throw new InvalidUserIdError();
    }
    return new UserId(trimmedValue);
  }

  equals(other: UserId): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}
