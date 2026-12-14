export const NICKNAME_MIN_LENGTH = 2;
export const NICKNAME_MAX_LENGTH = 20;

export type NicknameInvalidReason = 'too_short' | 'too_long' | 'invalid_chars';

export type NicknameValidation =
  | { ok: true; nickname: string }
  | { ok: false; reason: NicknameInvalidReason };

// eslint-disable-next-line no-control-regex
const CONTROL_CHARS = /[\u0000-\u001f\u007f-\u009f]/;
// Caracteres de formato invisibles (salvo U+200D, que une emojis) y relleno vacío.
const INVISIBLE_CHARS = /(?![\u200d])[\p{Cf}\u3164\u115f\u1160]/u;

const segmenter = new Intl.Segmenter('es', { granularity: 'grapheme' });

/** Cuenta caracteres visibles (grafemas), no unidades UTF-16. */
export function countVisibleChars(text: string): number {
  let count = 0;
  for (const _ of segmenter.segment(text)) count += 1;
  return count;
}

/** Entre 2 y 20 caracteres visibles, sin caracteres de control. */
export function validateNickname(input: string): NicknameValidation {
  const nickname = input.trim();
  if (CONTROL_CHARS.test(nickname) || INVISIBLE_CHARS.test(nickname)) return { ok: false, reason: 'invalid_chars' };
  const length = countVisibleChars(nickname);
  if (length < NICKNAME_MIN_LENGTH) return { ok: false, reason: 'too_short' };
  if (length > NICKNAME_MAX_LENGTH) return { ok: false, reason: 'too_long' };
  return { ok: true, nickname };
}

/** Para comparar apodos: sin mayúsculas, sin tildes y recortado. */
export function normalizeNickname(input: string): string {
  return input
    .trim()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}
