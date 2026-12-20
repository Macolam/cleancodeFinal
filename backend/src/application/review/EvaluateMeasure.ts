import { MeasuredValue, type Evaluation, type UserId } from '../../domain/index.js';
import type { OwnedCards } from '../card/OwnedCards.js';

/** Cas d'usage : compare une mesure au seuil d'une fiche, sans modifier la fiche. */
export class EvaluateMeasure {
  constructor(private readonly ownedCards: OwnedCards) {}

  async execute(ownerId: UserId, cardId: string, measuredValue: number): Promise<Evaluation> {
    const card = await this.ownedCards.get(ownerId, cardId);
    return card.evaluate(MeasuredValue.of(measuredValue));
  }
}
