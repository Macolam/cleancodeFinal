import { ReviewCard, type CardRepository, type MetricRegistry, type ReviewDate, type UserId } from '../../domain/index.js';

interface SeedCard {
  readonly module: string;
  readonly metric: string;
  readonly threshold: number;
  readonly tags: readonly string[];
  readonly level: string;
  /** Nombre de jours écoulés depuis la dernière revue, ou null si la fiche n'a jamais été revue. */
  readonly reviewedDaysAgo: number | null;
}

/** Jeu de démonstration : des fiches dues aujourd'hui, d'autres pas encore, et une stabilisée. */
const SEED_CARDS: readonly SeedCard[] = [
  { module: 'src/order/OrderService.ts', metric: 'CYCLOMATIC_COMPLEXITY', threshold: 10, tags: ['back', 'domain'], level: 'LEVEL_1', reviewedDaysAgo: null },
  { module: 'src/order', metric: 'TEST_COVERAGE', threshold: 80, tags: ['back'], level: 'LEVEL_2', reviewedDaysAgo: 2 },
  { module: 'src/payment/PaymentGateway.ts', metric: 'FUNCTION_LENGTH', threshold: 30, tags: ['back', 'infra'], level: 'LEVEL_3', reviewedDaysAgo: 1 },
  { module: 'src/ui/CardForm.tsx', metric: 'PARAMETER_COUNT', threshold: 4, tags: ['front'], level: 'LEVEL_4', reviewedDaysAgo: 5 },
  { module: 'src/shared', metric: 'DUPLICATION_RATE', threshold: 5, tags: ['front', 'back'], level: 'STABILIZED', reviewedDaysAgo: 20 },
];

/** Remplit le repository avec le jeu de démonstration, daté par rapport au jour donné. */
export async function seedCards(
  cards: CardRepository,
  metrics: MetricRegistry,
  ownerId: UserId,
  today: ReviewDate,
): Promise<void> {
  for (const { reviewedDaysAgo, ...seed } of SEED_CARDS) {
    const card = ReviewCard.restore(
      {
        ...seed,
        id: cards.nextId().toString(),
        ownerId: ownerId.toString(),
        lastReviewDate: reviewedDaysAgo === null ? null : today.addDays(-reviewedDaysAgo).toString(),
      },
      metrics,
    );
    await cards.save(card);
  }
}
