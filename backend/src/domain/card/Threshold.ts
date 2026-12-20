import { DomainError } from '../shared/DomainError.js';

export class InvalidThresholdError extends DomainError {
  constructor(value: number) {
    super(`Le seuil doit être un nombre strictement positif (reçu : ${value})`);
  }
}

export class Threshold {
  private constructor(readonly value: number) {}

  static of(value: number): Threshold {
    if (!Number.isFinite(value) || value <= 0) {
      throw new InvalidThresholdError(value);
    }
    return new Threshold(value);
  }
}
