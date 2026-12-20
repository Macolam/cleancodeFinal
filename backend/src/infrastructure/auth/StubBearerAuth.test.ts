import { describe, expect, it } from 'vitest';
import { AuthenticationError } from '../../application/port/AuthPort.js';
import { UserId } from '../../domain/index.js';
import { StubBearerAuth } from './StubBearerAuth.js';

const auth = new StubBearerAuth(UserId.of('demo'));

describe('StubBearerAuth', () => {
  it.each([undefined, '', '  '])('attribue une requête sans jeton (%o) à l’utilisateur par défaut', async (header) => {
    expect((await auth.authenticate(header)).toString()).toBe('demo');
  });

  it('identifie l’utilisateur à partir du jeton Bearer', async () => {
    expect((await auth.authenticate('Bearer alice')).toString()).toBe('alice');
    expect((await auth.authenticate('bearer  bob ')).toString()).toBe('bob');
  });

  it.each(['Basic abc', 'Bearer', 'Bearer a b'])('refuse l’en-tête « %s »', async (header) => {
    await expect(auth.authenticate(header)).rejects.toThrow(AuthenticationError);
  });
});
