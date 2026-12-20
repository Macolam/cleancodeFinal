import { describe, expect, it } from 'vitest';
import { InvalidUserIdError, UserId } from './UserId.js';

describe('UserId', () => {
  it('identifie un utilisateur par une valeur non vide', () => {
    expect(UserId.of(' alice ').toString()).toBe('alice');
  });

  it.each(['', '   '])('refuse l’identifiant vide « %s »', (value) => {
    expect(() => UserId.of(value)).toThrow(InvalidUserIdError);
  });

  it('est égal à un autre identifiant de même valeur', () => {
    expect(UserId.of('alice').equals(UserId.of('alice'))).toBe(true);
    expect(UserId.of('alice').equals(UserId.of('bob'))).toBe(false);
  });
});
