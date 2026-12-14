import { describe, expect, it } from 'vitest';
import { GAME_CODE_ALPHABET, isValidCode, normalizeCode } from './code.js';

describe('GAME_CODE_ALPHABET', () => {
  it('no contiene caracteres ambiguos', () => {
    for (const char of ['I', 'L', 'O', '0', '1']) {
      expect(GAME_CODE_ALPHABET).not.toContain(char);
    }
  });
});

describe('normalizeCode', () => {
  it('pasa a mayúsculas y quita espacios y guiones', () => {
    expect(normalizeCode('ab-cd 23')).toBe('ABCD23');
    expect(normalizeCode(' abc-def ')).toBe('ABCDEF');
  });
});

describe('isValidCode', () => {
  it('exige 6 caracteres del alfabeto', () => {
    expect(isValidCode('ABCD23')).toBe(true);
    expect(isValidCode('ABCD2')).toBe(false);
    expect(isValidCode('ABCD234')).toBe(false);
    expect(isValidCode('ABCDO3')).toBe(false);
    expect(isValidCode('abcd23')).toBe(false);
  });
});
