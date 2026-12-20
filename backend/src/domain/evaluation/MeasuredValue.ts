import { DomainError } from '../shared/DomainError.js';

export class InvalidMeasureError extends DomainError {
  constructor(value: number) {
    super(`La mesure doit être un nombre positif ou nul (reçu : ${value})`);
  }
}

/** Valeur de la métrique relevée sur le module lors d'une revue. */
export class MeasuredValue {
  private constructor(readonly value: number) {}

  static of(value: number): MeasuredValue {
    if (!Number.isFinite(value) || value < 0) {
      throw new InvalidMeasureError(value);
    }
    return new MeasuredValue(value);
  }
}
