import { ReviewCard, type ReviewCardSnapshot } from '../card/ReviewCard.js';
import { MetricRegistry } from '../metric/MetricRegistry.js';

let generatedCardCount = 0;

/** Propriétaire par défaut des fiches de test. */
export const TEST_OWNER_ID = 'alice';

/** Génère un identifiant de fiche unique et lisible pour les tests. */
export function aCardId(): string {
  generatedCardCount += 1;
  return `00000000-0000-4000-8000-${String(generatedCardCount).padStart(12, '0')}`;
}

/** Fiche de test : complexité cyclomatique ≤ 10, niveau 1, jamais revue, sauf valeurs surchargées. */
export function aReviewCard(overrides: Partial<ReviewCardSnapshot> = {}): ReviewCard {
  return ReviewCard.restore(
    {
      id: aCardId(),
      ownerId: TEST_OWNER_ID,
      module: 'src/order/OrderService.ts',
      metric: 'CYCLOMATIC_COMPLEXITY',
      threshold: 10,
      tags: [],
      level: 'LEVEL_1',
      lastReviewDate: null,
      ...overrides,
    },
    MetricRegistry.withDefaultMetrics(),
  );
}
