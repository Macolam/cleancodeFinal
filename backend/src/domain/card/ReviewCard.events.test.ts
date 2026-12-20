import { describe, expect, it } from 'vitest';
import { MeasuredValue } from '../evaluation/MeasuredValue.js';
import { CardReviewed } from '../event/CardReviewed.js';
import { CardStabilized } from '../event/CardStabilized.js';
import { ReviewDate } from '../shared/ReviewDate.js';
import { aReviewCard } from '../testing/reviewCardFixture.js';

const REVIEW_DAY = ReviewDate.fromString('2026-03-10');

describe('ReviewCard : événements de domaine', () => {
  it('n’a aucun événement tant qu’elle n’est pas revue', () => {
    expect(aReviewCard().pullDomainEvents()).toEqual([]);
  });

  it('publie CardReviewed lors d’une revue', () => {
    const card = aReviewCard({ level: 'LEVEL_2' });

    card.review(MeasuredValue.of(12), REVIEW_DAY);

    const [event] = card.pullDomainEvents();
    expect(event).toBeInstanceOf(CardReviewed);
    expect(event).toMatchObject({
      cardId: card.id,
      date: REVIEW_DAY,
      conformity: 'MINOR_DEVIATION',
      waived: false,
    });
    expect((event as CardReviewed).previousLevel.name).toBe('LEVEL_2');
    expect((event as CardReviewed).newLevel.name).toBe('LEVEL_1');
  });

  it('publie aussi CardStabilized quand la fiche sort du système', () => {
    const card = aReviewCard({ level: 'LEVEL_6' });

    card.review(MeasuredValue.of(10), REVIEW_DAY);

    const events = card.pullDomainEvents();
    expect(events.map((event) => event.constructor)).toEqual([CardReviewed, CardStabilized]);
    expect(events[1]).toMatchObject({ cardId: card.id, date: REVIEW_DAY });
  });

  it('vide les événements une fois récupérés', () => {
    const card = aReviewCard();
    card.review(MeasuredValue.of(10), REVIEW_DAY);

    card.pullDomainEvents();

    expect(card.pullDomainEvents()).toEqual([]);
  });
});
