import { describe, expect, it } from 'vitest';
import { InvalidRequestError, parseSessionDate, parseTagsQuery } from './requestParsing.js';

describe('parseTagsQuery', () => {
  it('accepte l’absence de tag, un tag unique ou des tags répétés', () => {
    expect(parseTagsQuery(undefined)).toEqual([]);
    expect(parseTagsQuery('back')).toEqual(['back']);
    expect(parseTagsQuery(['back', 'front'])).toEqual(['back', 'front']);
  });

  it.each([{ x: 'back' }, ['back', 1]])('refuse une valeur qui n’est pas une liste de chaînes (%o)', (tags) => {
    expect(() => parseTagsQuery(tags)).toThrow(InvalidRequestError);
  });
});

describe('parseSessionDate', () => {
  it('accepte une requête sans corps', () => {
    expect(parseSessionDate(undefined)).toBeUndefined();
    expect(parseSessionDate(null)).toBeUndefined();
  });

  it('refuse un corps qui n’est pas un objet', () => {
    expect(() => parseSessionDate('2026-03-10')).toThrow(InvalidRequestError);
  });
});
