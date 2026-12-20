import { describe, expect, it } from 'vitest';
import { SystemClock } from './SystemClock.js';

describe('SystemClock', () => {
  it('donne la date du jour, dans le fuseau local, sans l’heure', () => {
    const clock = new SystemClock(() => new Date(2026, 2, 9, 23, 59));

    expect(clock.today().toString()).toBe('2026-03-09');
  });

  it('lit l’horloge système par défaut', () => {
    const now = new Date();
    const expected = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
      .map((part) => String(part).padStart(2, '0'))
      .join('-');

    expect(new SystemClock().today().toString()).toBe(expected);
  });
});
