import { describe, expect, it } from 'vitest';
import { InvalidModulePathError, ModulePath } from './ModulePath.js';

describe('ModulePath', () => {
  it('conserve le chemin du module', () => {
    expect(ModulePath.of('src/order/OrderService.ts').toString()).toBe('src/order/OrderService.ts');
  });

  it('retire les espaces autour du chemin', () => {
    expect(ModulePath.of('  src/order  ').toString()).toBe('src/order');
  });

  it.each(['', '   '])('refuse un module vide « %s »', (value) => {
    expect(() => ModulePath.of(value)).toThrow(InvalidModulePathError);
  });
});
