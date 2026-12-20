import express from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { UserId } from '../../domain/index.js';
import { StubBearerAuth } from '../auth/StubBearerAuth.js';
import { authenticate, currentUser } from './authenticate.js';

function appEchoingCurrentUser() {
  const app = express();
  app.use(authenticate(new StubBearerAuth(UserId.of('demo'))));
  app.get('/me', (_request, response) => {
    response.json({ userId: currentUser(response).toString() });
  });
  app.use((error: Error, _request: express.Request, response: express.Response, _next: express.NextFunction) => {
    response.status(401).json({ message: error.message });
  });
  return app;
}

describe('middleware authenticate', () => {
  it('rend l’utilisateur authentifié disponible pour la suite de la requête', async () => {
    const response = await request(appEchoingCurrentUser()).get('/me').set('Authorization', 'Bearer alice');

    expect(response.body).toEqual({ userId: 'alice' });
  });

  it('transmet le refus d’authentification au gestionnaire d’erreurs', async () => {
    const response = await request(appEchoingCurrentUser()).get('/me').set('Authorization', 'Basic xyz');

    expect(response.status).toBe(401);
  });
});
