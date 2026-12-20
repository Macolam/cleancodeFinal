import { describe, expect, it } from 'vitest';
import {
  InvalidReviewDateError,
  MetricRegistry,
  ReviewDate,
  SessionAlreadyStartedError,
  SessionOutOfOrderError,
  UserId,
  type ReviewCard,
} from '../../domain/index.js';
import { aReviewCard } from '../../domain/testing/reviewCardFixture.js';
import { InMemoryCardRepository } from '../../infrastructure/persistence/InMemoryCardRepository.js';
import { InMemoryReviewSessionRepository } from '../../infrastructure/persistence/InMemoryReviewSessionRepository.js';
import { FixedClock } from '../testing/FixedClock.js';
import { StartReviewSession } from './StartReviewSession.js';

const alice = UserId.of('alice');
const bob = UserId.of('bob');
const ids = (cards: ReviewCard[]) => cards.map((card) => card.id.toString());

async function setUp(...existingCards: ReviewCard[]) {
  const cards = new InMemoryCardRepository(MetricRegistry.withDefaultMetrics());
  for (const card of existingCards) await cards.save(card);
  const sessions = new InMemoryReviewSessionRepository();
  const clock = new FixedClock('2026-03-10');
  return { sessions, clock, startSession: new StartReviewSession(cards, sessions, clock) };
}

describe('StartReviewSession', () => {
  it('propose aujourd’hui les fiches dues de l’utilisateur et enregistre la session', async () => {
    const due = aReviewCard({ ownerId: 'alice', level: 'LEVEL_2', lastReviewDate: '2026-03-08' });
    const notDue = aReviewCard({ ownerId: 'alice', level: 'LEVEL_3', lastReviewDate: '2026-03-08' });
    const bobCard = aReviewCard({ ownerId: 'bob' });
    const { sessions, startSession } = await setUp(due, notDue, bobCard);

    const started = await startSession.execute(alice);

    expect(started.date.toString()).toBe('2026-03-10');
    expect(ids(started.cards)).toEqual(ids([due]));
    expect((await sessions.findLatest(alice))?.includes(due.id)).toBe(true);
  });

  it('démarre la session à la date demandée', async () => {
    const { startSession } = await setUp(aReviewCard({ ownerId: 'alice' }));

    const started = await startSession.execute(alice, '2026-04-01');

    expect(started.date.toString()).toBe('2026-04-01');
    expect(started.cards).toHaveLength(1);
  });

  it('refuse une deuxième session le même jour', async () => {
    const { startSession } = await setUp();
    await startSession.execute(alice);

    await expect(startSession.execute(alice)).rejects.toThrow(SessionAlreadyStartedError);
  });

  it('refuse une session antérieure à la dernière', async () => {
    const { startSession } = await setUp();
    await startSession.execute(alice);

    await expect(startSession.execute(alice, '2026-03-09')).rejects.toThrow(SessionOutOfOrderError);
  });

  it('laisse chaque utilisateur démarrer sa propre session du jour', async () => {
    const { sessions, startSession } = await setUp();
    await startSession.execute(alice);

    await startSession.execute(bob);

    expect(await sessions.findByDate(bob, ReviewDate.fromString('2026-03-10'))).not.toBeNull();
  });

  it('repropose le lendemain les fiches non évaluées', async () => {
    const skipped = aReviewCard({ ownerId: 'alice', level: 'LEVEL_3', lastReviewDate: '2026-03-07' });
    const { clock, startSession } = await setUp(skipped);
    await startSession.execute(alice);

    clock.setToday('2026-03-11');

    expect(ids((await startSession.execute(alice)).cards)).toEqual(ids([skipped]));
  });

  it('refuse une date mal formée', async () => {
    const { startSession } = await setUp();

    await expect(startSession.execute(alice, '10/03/2026')).rejects.toThrow(InvalidReviewDateError);
  });
});
