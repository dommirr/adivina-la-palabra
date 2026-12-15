import { describe, expect, it } from 'vitest';
import { keepLetters, normalizeWord, validateChain, validateWord, wordsEqual } from './word.js';

describe('normalizeWord y wordsEqual', () => {
  it('ignora mayúsculas, tildes, diéresis y espacios exteriores', () => {
    expect(wordsEqual(' CAMIÓN ', 'camion')).toBe(true);
    expect(wordsEqual('pingüino', 'PINGUINO')).toBe(true);
  });

  it('distingue la ñ de la n', () => {
    expect(wordsEqual('año', 'ano')).toBe(false);
    expect(wordsEqual('año', 'AÑO')).toBe(true);
  });

  it('trata igual la entrada descompuesta (NFD)', () => {
    expect(normalizeWord('año')).toBe('año');
    expect(wordsEqual('arbol', 'árbol')).toBe(true);
  });
});

describe('validateWord', () => {
  it.each([
    ['', 'empty'],
    ['   ', 'empty'],
    ['a', 'too_short'],
    ['a'.repeat(21), 'too_long'],
    ['t4bla', 'invalid_chars'],
    ['dos palabras', 'invalid_chars'],
    ['bien-estar', 'invalid_chars'],
    ['çedilla', 'invalid_chars'],
  ])('rechaza «%s» (%s)', (input, reason) => {
    expect(validateWord(input)).toEqual({ ok: false, reason });
  });

  it('acepta los límites 2 y 20 y conserva la escritura del autor', () => {
    expect(validateWord('ña')).toEqual({ ok: true, word: 'ña' });
    expect(validateWord('a'.repeat(20)).ok).toBe(true);
    expect(validateWord(' Árbol ')).toEqual({ ok: true, word: 'Árbol' });
  });
});

describe('validateChain', () => {
  it('acepta cinco palabras distintas', () => {
    const words = ['mar', 'ola', 'surf', 'año', 'ano'];
    expect(validateChain(words)).toEqual({ ok: true, words });
  });

  it('marca cada error por índice, incluidas repetidas que difieren en tildes', () => {
    expect(validateChain(['Rosa', 'rosá', 't4', 'm', ''])).toEqual({
      ok: false,
      errors: [
        { index: 1, reason: 'duplicate' },
        { index: 2, reason: 'invalid_chars' },
        { index: 3, reason: 'too_short' },
        { index: 4, reason: 'empty' },
      ],
    });
  });

  it('exige exactamente cinco', () => {
    expect(validateChain(['mar', 'ola']).ok).toBe(false);
    expect(validateChain(['mar', 'ola', 'sol', 'pez', 'red', 'uno']).ok).toBe(false);
  });
});

describe('keepLetters', () => {
  it('descarta lo que no es letra', () => {
    expect(keepLetters('a1 b-ñ.ü!')).toBe('abñü');
  });
});
