import { normalizeWord, onlyLetters } from './word.js';

/** Inicial más las letras de pista, siempre de izquierda a derecha. */
export function visiblePrefix(word: string, hints: number): string {
  return word.slice(0, 1 + hints);
}

/** Solo si tras revelar otra letra queda al menos una oculta. */
export function canRequestHint(word: string, hints: number): boolean {
  return 1 + hints + 1 < word.length;
}

/** Un intento mal formado se rechaza sin consumir el turno. */
export function checkGuessShape(word: string, hints: number, guess: string): boolean {
  const attempt = guess.trim().normalize('NFC');
  if (attempt.length !== word.length || !onlyLetters(attempt)) return false;
  const size = visiblePrefix(word, hints).length;
  return normalizeWord(attempt.slice(0, size)) === normalizeWord(word.slice(0, size));
}
