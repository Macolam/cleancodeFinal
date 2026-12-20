import express from 'express';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { errorHandler } from './errorHandler.js';

function appThrowing(error: unknown, logError = vi.fn()) {
  const app = express();
  app.get('/boom', () => {
    throw error;
  });
  app.use(errorHandler(logError));
  return { app, logError };
}

describe('errorHandler', () => {
  it('masque les erreurs inattendues derrière un 500 et les journalise', async () => {
    const failure = new Error('connexion perdue');
    const { app, logError } = appThrowing(failure);

    const response = await request(app).get('/boom');

    expect(response.status).toBe(500);
    expect(response.body).toEqual({ message: 'Erreur interne du serveur' });
    expect(logError).toHaveBeenCalledWith(failure);
  });

  it('conserve le statut 4xx d’une erreur HTTP d’Express', async () => {
    const tooLarge = Object.assign(new Error('request entity too large'), { status: 413 });

    const response = await request(appThrowing(tooLarge).app).get('/boom');

    expect(response.status).toBe(413);
    expect(response.body).toEqual({ message: 'request entity too large' });
  });

  it('traite comme interne une erreur au statut 5xx ou une valeur qui n’est pas une erreur', async () => {
    const unavailable = Object.assign(new Error('indisponible'), { status: 503 });

    expect((await request(appThrowing(unavailable).app).get('/boom')).status).toBe(500);
    expect((await request(appThrowing('panne').app).get('/boom')).status).toBe(500);
  });

  it('journalise sur la console par défaut', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const app = express();
    app.get('/boom', () => {
      throw new Error('panne');
    });
    app.use(errorHandler());

    await request(app).get('/boom');

    expect(consoleError).toHaveBeenCalled();
    consoleError.mockRestore();
  });
});
