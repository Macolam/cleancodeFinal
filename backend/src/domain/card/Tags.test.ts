import { describe, expect, it } from 'vitest';
import { Tags } from './Tags.js';

describe('Tags', () => {
  it('est vide par défaut', () => {
    expect(Tags.none().toArray()).toEqual([]);
  });

  it('supprime les doublons, les espaces et les tags vides', () => {
    expect(Tags.of(['back', ' back ', 'domain', '']).toArray()).toEqual(['back', 'domain']);
  });

  it('indique si au moins un des tags recherchés est présent', () => {
    const tags = Tags.of(['back', 'domain']);

    expect(tags.hasAnyOf(['front', 'domain'])).toBe(true);
    expect(tags.hasAnyOf(['front'])).toBe(false);
  });

  it('accepte toute fiche quand aucun tag n’est recherché', () => {
    expect(Tags.none().hasAnyOf([])).toBe(true);
  });
});
