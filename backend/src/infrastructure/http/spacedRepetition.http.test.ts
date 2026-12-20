import { describe, expect, it } from 'vitest';
import { VALID_CARD, aTestBackend } from './testing/testBackend.js';

/** Parcours complet par l'API, comme le ferait le front : du jour de création à la stabilisation. */
describe('API : parcours de répétition espacée', () => {
  it('fait monter une fiche conforme jusqu’à sa stabilisation en attendant 2, 3, 5, 8 puis 13 jours entre deux revues', async () => {
    const { api, clock } = aTestBackend();
    const { body: card } = await api.post('/cards').send(VALID_CARD);
    const conformDays = ['2026-03-10', '2026-03-12', '2026-03-15', '2026-03-20', '2026-03-28', '2026-04-10'];
    const levels: string[] = [];

    for (const day of conformDays) {
      clock.setToday(day);
      const session = await api.post('/review-sessions');
      expect(session.body.cards.map((proposed: { id: string }) => proposed.id)).toEqual([card.id]);
      const outcome = await api.patch(`/cards/${card.id}/review`).send({ measuredValue: 9 });
      levels.push(outcome.body.card.level);
    }

    expect(levels).toEqual(['LEVEL_2', 'LEVEL_3', 'LEVEL_4', 'LEVEL_5', 'LEVEL_6', 'STABILIZED']);
    clock.setToday('2026-06-01');
    expect((await api.post('/review-sessions')).body.cards).toEqual([]);
  });

  it('ne propose pas une fiche avant son échéance, et repropose une fiche non évaluée', async () => {
    const { api, clock } = aTestBackend();
    const { body: card } = await api.post('/cards').send(VALID_CARD);
    await api.post('/review-sessions');
    await api.patch(`/cards/${card.id}/review`).send({ measuredValue: 9 });

    clock.setToday('2026-03-11');
    expect((await api.post('/review-sessions')).body.cards).toEqual([]);

    clock.setToday('2026-03-12');
    expect((await api.post('/review-sessions')).body.cards).toHaveLength(1);

    clock.setToday('2026-03-13');
    expect((await api.post('/review-sessions')).body.cards).toHaveLength(1);
  });

  it('recule d’un niveau sur un écart mineur et revient au niveau 1 sur un écart majeur', async () => {
    const { api, clock } = aTestBackend();
    const { body: card } = await api.post('/cards').send(VALID_CARD);
    const reviewOn = async (day: string, measuredValue: number) => {
      clock.setToday(day);
      await api.post('/review-sessions');
      return (await api.patch(`/cards/${card.id}/review`).send({ measuredValue })).body;
    };

    await reviewOn('2026-03-10', 9);
    await reviewOn('2026-03-12', 9);
    const minor = await reviewOn('2026-03-15', 12);
    const major = await reviewOn('2026-03-17', 20);

    expect([minor.previousLevel, minor.card.level, minor.evaluation.conformity]).toEqual([
      'LEVEL_3',
      'LEVEL_2',
      'MINOR_DEVIATION',
    ]);
    expect([major.previousLevel, major.card.level, major.evaluation.conformity]).toEqual([
      'LEVEL_2',
      'LEVEL_1',
      'MAJOR_DEVIATION',
    ]);
  });
});
