import type { Evaluation } from '../evaluation/Evaluation.js';
import type { Level } from './Level.js';
import type { ReviewCard } from './ReviewCard.js';

/** Résultat de la revue d'une fiche : son nouvel état, l'évaluation et le niveau quitté. */
export interface ReviewOutcome {
  readonly card: ReviewCard;
  readonly evaluation: Evaluation;
  readonly previousLevel: Level;
  readonly waived: boolean;
}
