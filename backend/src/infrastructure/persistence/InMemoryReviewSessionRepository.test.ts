import { describe, expect, it } from 'vitest';
import { ReviewDate, ReviewSession, UserId } from '../../domain/index.js';
import { InMemoryReviewSessionRepository } from './InMemoryReviewSessionRepository.js';

const alice = UserId.of('alice');
const bob = UserId.of('bob');
const day = (value: string) => ReviewDate.fromString(value);
const emptySession = (date: string) => ReviewSession.start(day(date), []);

describe('InMemoryReviewSessionRepository', () => {
  it('n’a aucune session au départ', async () => {
    const repository = new InMemoryReviewSessionRepository();

    expect(await repository.findLatest(alice)).toBeNull();
    expect(await repository.findByDate(alice, day('2026-03-10'))).toBeNull();
  });

  it('retrouve une session par sa date', async () => {
    const repository = new InMemoryReviewSessionRepository();
    await repository.save(alice, emptySession('2026-03-10'));

    const session = await repository.findByDate(alice, day('2026-03-10'));

    expect(session?.date.toString()).toBe('2026-03-10');
  });

  it('renvoie la session la plus récente, quel que soit l’ordre d’enregistrement', async () => {
    const repository = new InMemoryReviewSessionRepository();
    await repository.save(alice, emptySession('2026-03-12'));
    await repository.save(alice, emptySession('2026-03-10'));

    expect((await repository.findLatest(alice))?.date.toString()).toBe('2026-03-12');
  });

  it('sépare les sessions de chaque utilisateur', async () => {
    const repository = new InMemoryReviewSessionRepository();
    await repository.save(alice, emptySession('2026-03-10'));

    expect(await repository.findLatest(bob)).toBeNull();
    expect(await repository.findByDate(bob, day('2026-03-10'))).toBeNull();
  });
});
