import { describe, expect, it } from 'vitest';
import type { ReviewCard } from '../card/ReviewCard.js';
import { ReviewDate } from '../shared/ReviewDate.js';
import { aReviewCard } from '../testing/reviewCardFixture.js';
import { ReviewSession } from './ReviewSession.js';
import { ReviewSessionPlanner, SessionAlreadyStartedError, SessionOutOfOrderError } from './ReviewSessionPlanner.js';

const day = (value: string) => ReviewDate.fromString(value);
const proposedIds = (cards: ReviewCard[]) => cards.map((card) => card.id.toString());

describe('ReviewSessionPlanner : fiches proposées', () => {
  const planner = new ReviewSessionPlanner();

  it('propose les fiches dont le délai de revue est écoulé', () => {
    const neverReviewed = aReviewCard({ lastReviewDate: null });
    const dueLevel2 = aReviewCard({ level: 'LEVEL_2', lastReviewDate: '2026-03-08' });
    const notYetDueLevel3 = aReviewCard({ level: 'LEVEL_3', lastReviewDate: '2026-03-08' });

    const session = planner.plan(day('2026-03-10'), [neverReviewed, dueLevel2, notYetDueLevel3], null);

    expect(session.date.toString()).toBe('2026-03-10');
    expect(session.cardIds.map(String)).toEqual(proposedIds([neverReviewed, dueLevel2]));
  });

  it('ne propose jamais une fiche stabilisée', () => {
    const stabilized = aReviewCard({ level: 'STABILIZED', lastReviewDate: '2026-01-01' });

    const session = planner.plan(day('2026-03-10'), [stabilized], null);

    expect(session.cardIds).toEqual([]);
  });
});

describe('ReviewSessionPlanner : reprise des fiches non évaluées', () => {
  const planner = new ReviewSessionPlanner();

  it('repropose les fiches de la session précédente qui n’ont pas été évaluées', () => {
    const skipped = aReviewCard({ level: 'LEVEL_3', lastReviewDate: '2026-03-08' });
    const previousSession = ReviewSession.start(day('2026-03-09'), [skipped.id]);

    const session = planner.plan(day('2026-03-10'), [skipped], previousSession);

    expect(session.cardIds.map(String)).toEqual(proposedIds([skipped]));
  });

  it('ne repropose pas les fiches évaluées lors de la session précédente', () => {
    const evaluated = aReviewCard({ level: 'LEVEL_3', lastReviewDate: '2026-03-09' });
    const previousSession = ReviewSession.start(day('2026-03-09'), [evaluated.id]);

    const session = planner.plan(day('2026-03-10'), [evaluated], previousSession);

    expect(session.cardIds).toEqual([]);
  });

  it('ne repropose pas une fiche stabilisée depuis la session précédente', () => {
    const stabilized = aReviewCard({ level: 'STABILIZED', lastReviewDate: '2026-03-08' });
    const previousSession = ReviewSession.start(day('2026-03-09'), [stabilized.id]);

    const session = planner.plan(day('2026-03-10'), [stabilized], previousSession);

    expect(session.cardIds).toEqual([]);
  });

  it('ne propose qu’une fois une fiche à la fois due et reprise', () => {
    const skippedAndDue = aReviewCard({ level: 'LEVEL_1', lastReviewDate: '2026-03-01' });
    const previousSession = ReviewSession.start(day('2026-03-09'), [skippedAndDue.id]);

    const session = planner.plan(day('2026-03-10'), [skippedAndDue], previousSession);

    expect(session.cardIds).toHaveLength(1);
  });
});

describe('ReviewSessionPlanner : une seule session par jour', () => {
  const planner = new ReviewSessionPlanner();

  it('refuse une deuxième session le même jour', () => {
    const todaySession = ReviewSession.start(day('2026-03-10'), []);

    expect(() => planner.plan(day('2026-03-10'), [], todaySession)).toThrow(SessionAlreadyStartedError);
  });

  it('refuse une session antérieure à la dernière session réalisée', () => {
    const latestSession = ReviewSession.start(day('2026-03-10'), []);

    expect(() => planner.plan(day('2026-03-09'), [], latestSession)).toThrow(SessionOutOfOrderError);
  });

  it('accepte une session le lendemain de la précédente', () => {
    const latestSession = ReviewSession.start(day('2026-03-10'), []);

    expect(planner.plan(day('2026-03-11'), [], latestSession).date.toString()).toBe('2026-03-11');
  });
});
