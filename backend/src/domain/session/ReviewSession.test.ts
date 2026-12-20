import { describe, expect, it } from 'vitest';
import { CardId } from '../card/CardId.js';
import { ReviewDate } from '../shared/ReviewDate.js';
import { aCardId } from '../testing/reviewCardFixture.js';
import { CardNotInSessionError, ReviewSession } from './ReviewSession.js';

const SESSION_DAY = ReviewDate.fromString('2026-03-10');
const newCardId = () => CardId.fromString(aCardId());

describe('ReviewSession', () => {
  it('est identifiée par sa date et propose une liste de fiches', () => {
    const [first, second] = [newCardId(), newCardId()];

    const session = ReviewSession.start(SESSION_DAY, [first, second]);

    expect(session.date.equals(SESSION_DAY)).toBe(true);
    expect(session.cardIds).toEqual([first, second]);
  });

  it('ne propose pas deux fois la même fiche', () => {
    const cardId = newCardId();

    const session = ReviewSession.start(SESSION_DAY, [cardId, CardId.fromString(cardId.toString())]);

    expect(session.cardIds).toHaveLength(1);
  });

  it('sait si une fiche lui a été proposée', () => {
    const [proposed, other] = [newCardId(), newCardId()];
    const session = ReviewSession.start(SESSION_DAY, [proposed]);

    expect(session.includes(proposed)).toBe(true);
    expect(session.includes(other)).toBe(false);
  });

  it('accepte la revue d’une fiche qui lui a été proposée', () => {
    const proposed = newCardId();
    const session = ReviewSession.start(SESSION_DAY, [proposed]);

    expect(() => session.assertIncludes(proposed)).not.toThrow();
  });

  it('refuse la revue d’une fiche qui ne lui a pas été proposée', () => {
    const session = ReviewSession.start(SESSION_DAY, [newCardId()]);

    expect(() => session.assertIncludes(newCardId())).toThrow(CardNotInSessionError);
  });

  it('se reconstitue à partir d’un instantané', () => {
    const cardId = newCardId();
    const snapshot = { date: '2026-03-10', cardIds: [cardId.toString()] };

    const session = ReviewSession.restore(snapshot);

    expect(session.includes(cardId)).toBe(true);
    expect(session.toSnapshot()).toEqual(snapshot);
  });
});
