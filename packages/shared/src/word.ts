import type { ChainError, WordInvalidReason } from './types.js';

export const WORD_MIN_LENGTH = 2;
export const WORD_MAX_LENGTH = 20;
export const CHAIN_LENGTH = 5;
/** Palabras que adivina el rival: todas menos la primera. */
export const HIDDEN_WORDS = CHAIN_LENGTH - 1;

const ONLY_LETTERS = /^[a-zA-ZáéíóúÁÉÍÓÚüÜñÑ]*$/;
const NOT_LETTERS = /[^a-zA-ZáéíóúÁÉÍÓÚüÜñÑ]/g;

export type WordValidation = { ok: true; word: string } | { ok: false; reason: WordInvalidReason };
export type ChainValidation = { ok: true; words: string[] } | { ok: false; errors: ChainError[] };

/** Para comparar: sin mayúsculas, tildes ni diéresis. La ñ es distinta de la n. */
export function normalizeWord(input: string): string {
  return input
    .trim()
    .normalize('NFD')
    .replace(/[́̈]/g, '')
    .normalize('NFC')
    .toLocaleLowerCase('es');
}

export function wordsEqual(a: string, b: string): boolean {
  return normalizeWord(a) === normalizeWord(b);
}

export function onlyLetters(input: string): boolean {
  return ONLY_LETTERS.test(input);
}

/** Descarta lo que no sea una letra del español (para filtrar la escritura). */
export function keepLetters(input: string): string {
  return input.normalize('NFC').replace(NOT_LETTERS, '');
}

export function validateWord(input: string): WordValidation {
  const word = input.trim().normalize('NFC');
  if (word.length === 0) return { ok: false, reason: 'empty' };
  if (!onlyLetters(word)) return { ok: false, reason: 'invalid_chars' };
  if (word.length < WORD_MIN_LENGTH) return { ok: false, reason: 'too_short' };
  if (word.length > WORD_MAX_LENGTH) return { ok: false, reason: 'too_long' };
  return { ok: true, word };
}

/** Exactamente 5 palabras válidas y sin repetir; los errores van por índice. */
export function validateChain(input: readonly string[]): ChainValidation {
  const words: string[] = [];
  const errors: ChainError[] = [];
  const seen = new Set<string>();
  for (let index = 0; index < CHAIN_LENGTH; index += 1) {
    const result = validateWord(input[index] ?? '');
    if (!result.ok) {
      errors.push({ index, reason: result.reason });
      continue;
    }
    const key = normalizeWord(result.word);
    if (seen.has(key)) errors.push({ index, reason: 'duplicate' });
    seen.add(key);
    words.push(result.word);
  }
  if (errors.length > 0 || input.length !== CHAIN_LENGTH) return { ok: false, errors };
  return { ok: true, words };
}
