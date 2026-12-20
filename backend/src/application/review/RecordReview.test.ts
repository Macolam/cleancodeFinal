import { describe, expect, it } from 'vitest';
import {
  CardNotInSessionError,
  CardReviewed,
  CardStabilized,
  InvalidMeasureError,
  MetricRegistry,
  ReviewDate,
  ReviewSession,
  UserId,
  type ReviewCard,
} from '../../domain/index.js';
import { aReviewCard } from '../../domain/testing/reviewCardFixture.js';
import { InMemoryDomainEventPublisher } from '../../infrastructure/event/InMemoryDomainEventPublisher.js';
import { InMemoryCardRepository } from '../../infrastructure/persistence/InMemoryCardRepository.js';
import { InMemoryReviewSessionRepository } from '../../infrastructure/persistence/InMemoryReviewSessionRepository.js';
import { OwnedCards } from '../card/OwnedCards.js';
import { NoReviewSessionError } from '../errors.js';
import { RecordReview } from './RecordReview.js';

const alice = UserId.of('alice');
const SESSION_DAY = '2026-03-10';

async function setUp(card: ReviewCard, proposedInSession = true) {
  const cards = new InMemoryCardRepository(MetricRegistry.withDefaultMetrics());
  await cards.save(card);
  const sessions = new InMemoryReviewSessionRepository();
  await sessions.save(alice, ReviewSession.start(ReviewDate.fromString(SESSION_DAY), proposedInSession ? [card.id] : []));
  const events = new InMemoryDomainEventPublisher();
  const recordReview = new RecordReview(new OwnedCards(cards), cards, sessions, events);
  return { cards, sessions, events, recordReview };
}

describe('RecordReview', () => {
  it('fait monter de niveau une fiche conforme et la date du jour de la session', async () => {
    const card = aReviewCard({ ownerId: 'alice', level: 'LEVEL_2', lastReviewDate: '2026-03-08' });
    const { cards, recordReview } = await setUp(card);

    const outcome = await recordReview.execute(alice, card.id.toString(), { measuredValue: 8 });

    expect(outcome.previousLevel.name).toBe('LEVEL_2');
    expect(outcome.card.level.name).toBe('LEVEL_3');
    expect(outcome.evaluation.conformity).toBe('CONFORM');
    expect(outcome.waived).toBe(false);
    expect((await cards.findById(card.id))?.toSnapshot()).toMatchObject({ level: 'LEVEL_3', lastReviewDate: SESSION_DAY });
  });

  it('applique la dérogation demandée', async () => {
    const card = aReviewCard({ ownerId: 'alice' });
    const { recordReview } = await setUp(card);

    const outcome = await recordReview.execute(alice, card.id.toString(), { measuredValue: 30, forceConformity: true });

    expect(outcome.waived).toBe(true);
    expect(outcome.card.level.name).toBe('LEVEL_2');
  });

  it('publie les événements de la revue', async () => {
    const card = aReviewCard({ ownerId: 'alice', level: 'LEVEL_6', lastReviewDate: '2026-02-20' });
    const { events, recordReview } = await setUp(card);

    await recordReview.execute(alice, card.id.toString(), { measuredValue: 8 });

    expect(events.published().map((event) => event.constructor)).toEqual([CardReviewed, CardStabilized]);
  });

  it('refuse une fiche qui n’a pas été proposée dans la session', async () => {
    const card = aReviewCard({ ownerId: 'alice' });
    const { recordReview } = await setUp(card, false);

    await expect(recordReview.execute(alice, card.id.toString(), { measuredValue: 8 })).rejects.toThrow(
      CardNotInSessionError,
    );
  });

  it('refuse une revue tant qu’aucune session n’a été démarrée', async () => {
    const card = aReviewCard({ ownerId: 'alice' });
    const cards = new InMemoryCardRepository(MetricRegistry.withDefaultMetrics());
    await cards.save(card);
    const recordReview = new RecordReview(
      new OwnedCards(cards),
      cards,
      new InMemoryReviewSessionRepository(),
      new InMemoryDomainEventPublisher(),
    );

    await expect(recordReview.execute(alice, card.id.toString(), { measuredValue: 8 })).rejects.toThrow(
      NoReviewSessionError,
    );
  });

  it('refuse une mesure invalide sans modifier la fiche', async () => {
    const card = aReviewCard({ ownerId: 'alice' });
    const { cards, recordReview } = await setUp(card);

    await expect(recordReview.execute(alice, card.id.toString(), { measuredValue: -3 })).rejects.toThrow(
      InvalidMeasureError,
    );
    expect((await cards.findById(card.id))?.toSnapshot()).toEqual(card.toSnapshot());
  });
});
