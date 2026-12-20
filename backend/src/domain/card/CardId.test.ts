import { describe, expect, it } from 'vitest';
import { CardId, InvalidCardIdError } from './CardId.js';

const VALID_UUID = '3f1c2a4e-8b7d-4c1a-9e2f-5d6b7a8c9d0e';

describe('CardId', () => {
  it('se crée à partir d’un UUID', () => {
    expect(CardId.fromString(VALID_UUID).toString()).toBe(VALID_UUID);
  });

  it('normalise l’UUID en minuscules', () => {
    expect(CardId.fromString(VALID_UUID.toUpperCase()).toString()).toBe(VALID_UUID);
  });

  it.each(['', 'not-a-uuid', '3f1c2a4e-8b7d-4c1a-9e2f'])('refuse « %s »', (value) => {
    expect(() => CardId.fromString(value)).toThrow(InvalidCardIdError);
  });

  it('est égal à un identifiant de même valeur', () => {
    expect(CardId.fromString(VALID_UUID).equals(CardId.fromString(VALID_UUID))).toBe(true);
    expect(CardId.fromString(VALID_UUID).equals(CardId.fromString('00000000-0000-4000-8000-000000000000'))).toBe(false);
  });
});
