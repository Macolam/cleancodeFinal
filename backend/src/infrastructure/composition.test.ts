import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { FixedClock } from '../application/testing/FixedClock.js';
import { createBackend, createSeededBackend } from './composition.js';

describe('composition du back', () => {
  it('démarre vide par défaut, avec l’horloge système', async () => {
    const { app } = createBackend();

    expect((await request(app).get('/cards')).body).toEqual([]);
  });

  it('peut démarrer avec le jeu de démonstration pour l’utilisateur par défaut', async () => {
    const { app } = await createSeededBackend({ clock: new FixedClock('2026-03-10') });

    const cards = await request(app).get('/cards');
    const otherUserCards = await request(app).get('/cards').set('Authorization', 'Bearer alice');
    const session = await request(app).post('/review-sessions');

    expect(cards.body).toHaveLength(5);
    expect(otherUserCards.body).toEqual([]);
    expect(session.body.cards).toHaveLength(3);
  });
});
