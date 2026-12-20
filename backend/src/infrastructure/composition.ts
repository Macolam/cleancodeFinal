import { CreateCard } from '../application/card/CreateCard.js';
import { ListCards } from '../application/card/ListCards.js';
import { ListMetrics } from '../application/card/ListMetrics.js';
import { OwnedCards } from '../application/card/OwnedCards.js';
import type { AuthPort } from '../application/port/AuthPort.js';
import { EvaluateMeasure } from '../application/review/EvaluateMeasure.js';
import { RecordReview } from '../application/review/RecordReview.js';
import { StartReviewSession } from '../application/review/StartReviewSession.js';
import { MetricRegistry, UserId, type ClockPort } from '../domain/index.js';
import { StubBearerAuth } from './auth/StubBearerAuth.js';
import { SystemClock } from './clock/SystemClock.js';
import { InMemoryDomainEventPublisher } from './event/InMemoryDomainEventPublisher.js';
import { createApp } from './http/createApp.js';
import { InMemoryCardRepository } from './persistence/InMemoryCardRepository.js';
import { InMemoryReviewSessionRepository } from './persistence/InMemoryReviewSessionRepository.js';
import { seedCards } from './seed/seedCards.js';

/** Utilisateur des requêtes sans jeton : le contrat ne prévoit pas d'authentification. */
export const DEFAULT_USER_ID = UserId.of('default-user');

export interface BackendOptions {
  readonly clock?: ClockPort;
  readonly auth?: AuthPort;
  readonly metrics?: MetricRegistry;
  readonly logError?: (error: unknown) => void;
}

/** Back prêt à servir, rempli avec le jeu de démonstration de l'utilisateur par défaut. */
export async function createSeededBackend(options: BackendOptions = {}) {
  const backend = createBackend(options);
  await seedCards(backend.cards, backend.metrics, DEFAULT_USER_ID, backend.clock.today());
  return backend;
}

/** Racine de composition : seul endroit qui choisit les adaptateurs et assemble les cas d'usage. */
export function createBackend({
  clock = new SystemClock(),
  auth = new StubBearerAuth(DEFAULT_USER_ID),
  metrics = MetricRegistry.withDefaultMetrics(),
  logError,
}: BackendOptions = {}) {
  const cards = new InMemoryCardRepository(metrics);
  const sessions = new InMemoryReviewSessionRepository();
  const events = new InMemoryDomainEventPublisher();
  const ownedCards = new OwnedCards(cards);

  const useCases = {
    listMetrics: new ListMetrics(metrics),
    listCards: new ListCards(cards),
    createCard: new CreateCard(cards, metrics),
    startReviewSession: new StartReviewSession(cards, sessions, clock),
    evaluateMeasure: new EvaluateMeasure(ownedCards),
    recordReview: new RecordReview(ownedCards, cards, sessions, events),
  };

  return { app: createApp({ useCases, auth, logError }), useCases, cards, sessions, events, metrics, clock };
}
