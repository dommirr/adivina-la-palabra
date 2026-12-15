import { describe, expect, it } from 'vitest';
import { canRequestHint, checkGuessShape, visiblePrefix } from './hint.js';

describe('pistas', () => {
  it('el prefijo crece de izquierda a derecha', () => {
    expect(visiblePrefix('playa', 0)).toBe('p');
    expect(visiblePrefix('playa', 2)).toBe('pla');
  });

  it('nunca permite revelar la última letra', () => {
    expect(canRequestHint('ya', 0)).toBe(false);
    expect(canRequestHint('sol', 0)).toBe(true);
    expect(canRequestHint('sol', 1)).toBe(false);
    expect(canRequestHint('a'.repeat(20), 17)).toBe(true);
    expect(canRequestHint('a'.repeat(20), 18)).toBe(false);
  });
});

describe('checkGuessShape', () => {
  it('exige longitud, letras y el prefijo visible', () => {
    expect(checkGuessShape('Árbol', 1, 'arbol')).toBe(true);
    expect(checkGuessShape('árbol', 0, 'arbos')).toBe(true);
    expect(checkGuessShape('árbol', 0, 'arbo')).toBe(false);
    expect(checkGuessShape('árbol', 0, 'arb0l')).toBe(false);
    expect(checkGuessShape('árbol', 0, 'brbol')).toBe(false);
    expect(checkGuessShape('árbol', 1, 'albol')).toBe(false);
  });
});
