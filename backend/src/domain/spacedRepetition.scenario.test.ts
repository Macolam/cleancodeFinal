import { describe, expect, it } from 'vitest';
import type { ReviewCard } from './card/ReviewCard.js';
import { MeasuredValue } from './evaluation/MeasuredValue.js';
import type { ReviewSession } from './session/ReviewSession.js';
import { ReviewSessionPlanner } from './session/ReviewSessionPlanner.js';
import { ReviewDate } from './shared/ReviewDate.js';
import { aReviewCard } from './testing/reviewCardFixture.js';

/** Scénario complet : une fiche « complexité ≤ 10 » revue à chaque session jusqu'à sa stabilisation. */
describe('répétition espacée : parcours complet d’une fiche', () => {
  const planner = new ReviewSessionPlanner();

  function runSession(date: string, cards: ReviewCard[], latest: ReviewSession | null, measure: number) {
    const session = planner.plan(ReviewDate.fromString(date), cards, latest);
    cards
      .filter((card) => session.includes(card.id))
      .forEach((card) => card.review(MeasuredValue.of(measure), session.date));
    return session;
  }

  it('monte de niveau selon les délais de Fibonacci puis sort du système', () => {
    const card = aReviewCard();
    // Création au niveau 1, puis attente de 2, 3, 5, 8 et 13 jours après chaque revue conforme.
    const conformReviewDays = ['2026-01-01', '2026-01-03', '2026-01-06', '2026-01-11', '2026-01-19', '2026-02-01'];
    let latest: ReviewSession | null = null;

    for (const date of conformReviewDays) {
      latest = runSession(date, [card], latest, 8);
      expect(latest.cardIds).toHaveLength(1);
    }

    expect(card.level.name).toBe('STABILIZED');
    expect(runSession('2026-03-01', [card], latest, 8).cardIds).toEqual([]);
  });

  it('n’est pas proposée avant l’échéance de son niveau', () => {
    const card = aReviewCard();
    const first = runSession('2026-01-01', [card], null, 8);

    const tooEarly = runSession('2026-01-02', [card], first, 8);
    const onTime = runSession('2026-01-03', [card], tooEarly, 8);

    expect(tooEarly.cardIds).toEqual([]);
    expect(onTime.cardIds).toHaveLength(1);
    expect(card.level.name).toBe('LEVEL_3');
  });

  it('revient au niveau 1 après un écart majeur', () => {
    const card = aReviewCard({ level: 'LEVEL_4', lastReviewDate: '2026-01-01' });

    runSession('2026-01-06', [card], null, 15);

    expect(card.level.name).toBe('LEVEL_1');
    expect(card.isDueOn(ReviewDate.fromString('2026-01-07'))).toBe(true);
  });
});
