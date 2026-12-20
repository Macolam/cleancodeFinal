import request from 'supertest';
import { FixedClock } from '../../../application/testing/FixedClock.js';
import { createBackend } from '../../composition.js';

export const VALID_CARD = {
  module: 'src/order/OrderService.ts',
  metric: 'CYCLOMATIC_COMPLEXITY',
  threshold: 10,
  tags: ['back', 'domain'],
};

/** Back complet en mémoire, avec une horloge fixée au 10 mars 2026, piloté par supertest. */
export function aTestBackend() {
  const clock = new FixedClock('2026-03-10');
  const logError = () => undefined;
  const backend = createBackend({ clock, logError });
  const api = request(backend.app);
  return { ...backend, clock, api };
}
