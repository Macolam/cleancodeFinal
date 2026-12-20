import type { Conformity } from '../evaluation/Conformity.js';
import { DomainError } from '../shared/DomainError.js';

const REVIEW_DELAYS_IN_DAYS = [1, 2, 3, 5, 8, 13] as const;

export const LEVEL_NAMES = ['LEVEL_1', 'LEVEL_2', 'LEVEL_3', 'LEVEL_4', 'LEVEL_5', 'LEVEL_6', 'STABILIZED'] as const;
export type LevelName = (typeof LEVEL_NAMES)[number];

const FIRST_LEVEL_INDEX = 0;
const STABILIZED_INDEX = LEVEL_NAMES.indexOf('STABILIZED');

export class InvalidLevelError extends DomainError {
  constructor(name: string) {
    super(`Niveau inconnu : « ${name} »`);
  }
}

export class CardStabilizedError extends DomainError {
  constructor() {
    super('La fiche est stabilisée : elle est sortie du système de revue');
  }
}

/** Position d'une fiche dans la répétition espacée : 6 niveaux puis STABILIZED. */
export class Level {
  private constructor(private readonly index: number) {}

  static initial(): Level {
    return new Level(FIRST_LEVEL_INDEX);
  }

  static fromName(name: string): Level {
    const index = LEVEL_NAMES.indexOf(name as LevelName);
    if (index === -1) {
      throw new InvalidLevelError(name);
    }
    return new Level(index);
  }

  get name(): LevelName {
    return LEVEL_NAMES[this.index];
  }

  isStabilized(): boolean {
    return this.index === STABILIZED_INDEX;
  }

  afterReview(conformity: Conformity): Level {
    switch (conformity) {
      case 'CONFORM':
        return this.promote();
      case 'MINOR_DEVIATION':
        return this.demote();
      case 'MAJOR_DEVIATION':
        return this.reset();
    }
  }

  /** Conforme : niveau supérieur ; depuis le niveau 6, la fiche est stabilisée. */
  promote(): Level {
    this.assertActive();
    return new Level(this.index + 1);
  }

  /** Écart mineur : recule d'un niveau, sans descendre sous le niveau 1. */
  demote(): Level {
    this.assertActive();
    return new Level(Math.max(this.index - 1, FIRST_LEVEL_INDEX));
  }

  /** Écart majeur : retour au niveau 1. */
  reset(): Level {
    this.assertActive();
    return Level.initial();
  }

  reviewDelayInDays(): number {
    this.assertActive();
    return REVIEW_DELAYS_IN_DAYS[this.index];
  }

  equals(other: Level): boolean {
    return this.index === other.index;
  }

  private assertActive(): void {
    if (this.isStabilized()) {
      throw new CardStabilizedError();
    }
  }
}
